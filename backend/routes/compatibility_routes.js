// routes/compatibility.js
import express from 'express';
import NodeCache from 'node-cache';
import { db } from '../server.js';
import { 
  calculateHoroscope, 
  calculateCompatibility,
  generateHoroscopeDescription
} from '../utils/astroUtils.js';
import { ValidationError, NotFoundError } from '../middleware/errorHandler.js';

const router = express.Router();

// Cache for compatibility calculations (2 hours TTL)
const compatibilityCache = new NodeCache({ stdTTL: 7200 });

// Calculate compatibility between user and profile
router.post('/calculate', async (req, res, next) => {
  try {
    const { profileId } = req.body;

    if (!profileId) {
      throw new ValidationError('Profile ID is required');
    }

    // Get user's birth data
    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new NotFoundError('User not found');
    }

    const userData = userDoc.data();
    if (!userData.birthData) {
      return res.status(400).json({
        error: 'User birth data not found',
        code: 'NO_USER_BIRTH_DATA',
        message: 'Please complete your profile with birth information first.'
      });
    }

    // Get profile's birth data
    const profileRef = db.collection('users').doc(req.user.uid).collection('profiles').doc(profileId);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      throw new NotFoundError('Profile not found');
    }

    const profileData = profileDoc.data();
    if (!profileData.birthData) {
      return res.status(400).json({
        error: 'Profile birth data not found',
        code: 'NO_PROFILE_BIRTH_DATA',
        message: 'Selected profile does not have birth information.'
      });
    }

    // Check cache
    const cacheKey = `compatibility_${req.user.uid}_${profileId}`;
    const cachedResult = compatibilityCache.get(cacheKey);

    if (cachedResult) {
      return res.json({
        ...cachedResult,
        cached: true
      });
    }

    // Calculate horoscopes
    const userHoroscope = calculateHoroscope(userData.birthData);
    const profileHoroscope = calculateHoroscope(profileData.birthData);

    // Calculate compatibility
    const compatibility = calculateCompatibility(userHoroscope, profileHoroscope);

    // Generate detailed comparison
    const comparison = generateDetailedComparison(userHoroscope, profileHoroscope);

    const result = {
      user: {
        name: userData.displayName || 'Vy',
        horoscope: {
          sun: userHoroscope.sun,
          moon: userHoroscope.moon,
          ascendant: userHoroscope.ascendant
        }
      },
      partner: {
        name: profileData.name,
        relationship: profileData.relationship,
        horoscope: {
          sun: profileHoroscope.sun,
          moon: profileHoroscope.moon,
          ascendant: profileHoroscope.ascendant
        }
      },
      compatibility,
      comparison,
      calculatedAt: new Date().toISOString()
    };

    // Cache the result
    compatibilityCache.set(cacheKey, result);

    // Store in database
    try {
      await userRef.collection('compatibilities').add({
        profileId,
        profileName: profileData.name,
        compatibility: compatibility.scores,
        createdAt: new Date()
      });
    } catch (error) {
      console.error('Error storing compatibility:', error);
    }

    res.json({
      ...result,
      cached: false
    });

  } catch (error) {
    next(error);
  }
});

// Get compatibility history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const compatibilityRef = db.collection('users').doc(req.user.uid).collection('compatibilities');
    const compatibilitySnapshot = await compatibilityRef
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .get();

    const compatibilities = [];
    compatibilitySnapshot.forEach(doc => {
      compatibilities.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString()
      });
    });

    res.json({
      compatibilities,
      count: compatibilities.length
    });

  } catch (error) {
    next(error);
  }
});

// Get compatibility between two specific profiles (not including user)
router.post('/profiles', async (req, res, next) => {
  try {
    const { profile1Id, profile2Id } = req.body;

    if (!profile1Id || !profile2Id) {
      throw new ValidationError('Both profile IDs are required');
    }

    if (profile1Id === profile2Id) {
      throw new ValidationError('Cannot compare profile with itself');
    }

    // Get both profiles
    const profilesRef = db.collection('users').doc(req.user.uid).collection('profiles');
    
    const [profile1Doc, profile2Doc] = await Promise.all([
      profilesRef.doc(profile1Id).get(),
      profilesRef.doc(profile2Id).get()
    ]);

    if (!profile1Doc.exists || !profile2Doc.exists) {
      throw new NotFoundError('One or both profiles not found');
    }

    const profile1Data = profile1Doc.data();
    const profile2Data = profile2Doc.data();

    if (!profile1Data.birthData || !profile2Data.birthData) {
      return res.status(400).json({
        error: 'Birth data missing',
        code: 'MISSING_BIRTH_DATA',
        message: 'Both profiles must have birth information.'
      });
    }

    // Check cache
    const cacheKey = `compatibility_profiles_${profile1Id}_${profile2Id}`;
    const cachedResult = compatibilityCache.get(cacheKey);

    if (cachedResult) {
      return res.json({
        ...cachedResult,
        cached: true
      });
    }

    // Calculate horoscopes
    const horoscope1 = calculateHoroscope(profile1Data.birthData);
    const horoscope2 = calculateHoroscope(profile2Data.birthData);

    // Calculate compatibility
    const compatibility = calculateCompatibility(horoscope1, horoscope2);

    // Generate detailed comparison
    const comparison = generateDetailedComparison(horoscope1, horoscope2);

    const result = {
      profile1: {
        id: profile1Id,
        name: profile1Data.name,
        relationship: profile1Data.relationship,
        horoscope: {
          sun: horoscope1.sun,
          moon: horoscope1.moon,
          ascendant: horoscope1.ascendant
        }
      },
      profile2: {
        id: profile2Id,
        name: profile2Data.name,
        relationship: profile2Data.relationship,
        horoscope: {
          sun: horoscope2.sun,
          moon: horoscope2.moon,
          ascendant: horoscope2.ascendant
        }
      },
      compatibility,
      comparison,
      calculatedAt: new Date().toISOString()
    };

    // Cache the result
    compatibilityCache.set(cacheKey, result);

    res.json({
      ...result,
      cached: false
    });

  } catch (error) {
    next(error);
  }
});

// Generate detailed comparison text
const generateDetailedComparison = (horoscope1, horoscope2) => {
  const comparison = {
    sun: generateSignComparison('Slunce', horoscope1.sun, horoscope2.sun),
    moon: generateSignComparison('Měsíc', horoscope1.moon, horoscope2.moon),
    ascendant: generateSignComparison('Ascendent', horoscope1.ascendant, horoscope2.ascendant),
    elements: generateElementAnalysis(horoscope1, horoscope2)
  };

  return comparison;
};

// Generate comparison for specific placement
const generateSignComparison = (placement, sign1, sign2) => {
  const sameSign = sign1.sign === sign2.sign;
  const sameElement = sign1.element === sign2.element;

  if (sameSign) {
    return {
      type: 'identical',
      description: `Oba máte ${placement} v ${sign1.sign}. To znamená velmi podobné základní vlastnosti v této oblasti.`,
      compatibility: 'high'
    };
  }

  if (sameElement) {
    return {
      type: 'same_element',
      description: `Váš ${placement} v ${sign1.sign} a partnerův v ${sign2.sign} jsou oba ${sign1.element.toLowerCase()}né znamení. Rozumíte si navzájem.`,
      compatibility: 'medium-high'
    };
  }

  // Check element compatibility
  const compatibility = getElementCompatibility(sign1.element, sign2.element);
  
  return {
    type: 'different',
    description: `Váš ${placement} v ${sign1.sign} (${sign1.element}) a partnerův v ${sign2.sign} (${sign2.element}) vytvářejí ${compatibility.description}.`,
    compatibility: compatibility.level
  };
};

// Generate element analysis
const generateElementAnalysis = (horoscope1, horoscope2) => {
  const elements1 = [horoscope1.sun.element, horoscope1.moon.element, horoscope1.ascendant.element];
  const elements2 = [horoscope2.sun.element, horoscope2.moon.element, horoscope2.ascendant.element];

  // Count elements
  const elementCount1 = elements1.reduce((acc, element) => {
    acc[element] = (acc[element] || 0) + 1;
    return acc;
  }, {});

  const elementCount2 = elements2.reduce((acc, element) => {
    acc[element] = (acc[element] || 0) + 1;
    return acc;
  }, {});

  // Find dominant elements
  const dominant1 = Object.keys(elementCount1).reduce((a, b) => 
    elementCount1[a] > elementCount1[b] ? a : b
  );
  const dominant2 = Object.keys(elementCount2).reduce((a, b) => 
    elementCount2[a] > elementCount2[b] ? a : b
  );

  const compatibility = getElementCompatibility(dominant1, dominant2);

  return {
    person1: { dominant: dominant1, distribution: elementCount1 },
    person2: { dominant: dominant2, distribution: elementCount2 },
    analysis: `Vaše dominantní energie je ${dominant1.toLowerCase()}ná, zatímco partnerova je ${dominant2.toLowerCase()}ná. ${compatibility.description}`,
    compatibility: compatibility.level
  };
};

// Get element compatibility
const getElementCompatibility = (element1, element2) => {
  const compatibilityMatrix = {
    'Oheň': {
      'Oheň': { level: 'high', description: 'intenzivní a energickou kombinaci' },
      'Země': { level: 'low', description: 'kontrastní, ale stabilizující vztah' },
      'Vzduch': { level: 'high', description: 'vzrušující a stimulující partnerství' },
      'Voda': { level: 'medium', description: 'vášnivý, ale někdy komplikovaný vztah' }
    },
    'Země': {
      'Oheň': { level: 'low', description: 'kontrastní, ale stabilizující vztah' },
      'Země': { level: 'high', description: 'praktickou a spolehlivou kombinaci' },
      'Vzduch': { level: 'medium', description: 'intelektuálně stimulující vztah' },
      'Voda': { level: 'high', description: 'hluboce harmonickou a pečující kombinaci' }
    },
    'Vzduch': {
      'Oheň': { level: 'high', description: 'vzrušující a stimulující partnerství' },
      'Země': { level: 'medium', description: 'intelektuálně stimulující vztah' },
      'Vzduch': { level: 'high', description: 'komunikativní a mentálně spřízněnou kombinaci' },
      'Voda': { level: 'medium', description: 'kreativní, ale někdy nepochopitelný vztah' }
    },
    'Voda': {
      'Oheň': { level: 'medium', description: 'vášnivý, ale někdy komplikovaný vztah' },
      'Země': { level: 'high', description: 'hluboce harmonickou a pečující kombinaci' },
      'Vzduch': { level: 'medium', description: 'kreativní, ale někdy nepochopitelný vztah' },
      'Voda': { level: 'high', description: 'intuitivní a emocionálně hlubokou kombinaci' }
    }
  };

  return compatibilityMatrix[element1]?.[element2] || { 
    level: 'medium', 
    description: 'zajímavou a učící kombinaci' 
  };
};

export default router;