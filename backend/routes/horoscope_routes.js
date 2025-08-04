// routes/horoscope.js
import express from 'express';
import NodeCache from 'node-cache';
import { db } from '../server.js';
import { 
  calculateHoroscope, 
  generateHoroscopeDescription,
  ZODIAC_SIGNS,
  PLANETS 
} from '../utils/astroUtils.js';
import { ValidationError, NotFoundError } from '../middleware/errorHandler.js';

const router = express.Router();

// Cache for horoscope calculations (1 hour TTL)
const horoscopeCache = new NodeCache({ stdTTL: 3600 });

// Get personal horoscope
router.get('/personal', async (req, res, next) => {
  try {
    // Get user's birth data
    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new NotFoundError('User not found');
    }

    const userData = userDoc.data();
    const birthData = userData.birthData;

    if (!birthData) {
      return res.status(400).json({
        error: 'Birth data not provided',
        code: 'NO_BIRTH_DATA',
        message: 'Please complete your profile with birth information first.'
      });
    }

    // Check cache first
    const cacheKey = `horoscope_${req.user.uid}_${JSON.stringify(birthData)}`;
    const cachedHoroscope = horoscopeCache.get(cacheKey);

    if (cachedHoroscope) {
      return res.json({
        horoscope: cachedHoroscope,
        cached: true,
        calculatedAt: cachedHoroscope.calculatedAt
      });
    }

    // Calculate horoscope
    const horoscope = calculateHoroscope(birthData);
    const description = generateHoroscopeDescription(horoscope);

    const result = {
      ...horoscope,
      description,
      birthData: {
        date: birthData.date,
        time: birthData.time,
        location: birthData.location.name
      }
    };

    // Cache the result
    horoscopeCache.set(cacheKey, result);

    // Store in database for future reference
    try {
      await userRef.collection('horoscopes').add({
        ...result,
        createdAt: new Date(),
        type: 'personal'
      });
    } catch (error) {
      console.error('Error storing horoscope:', error);
      // Don't fail the request if storage fails
    }

    res.json({
      horoscope: result,
      cached: false,
      calculatedAt: result.calculatedAt
    });

  } catch (error) {
    next(error);
  }
});

// Get horoscope for specific profile
router.get('/profile/:profileId', async (req, res, next) => {
  try {
    const { profileId } = req.params;

    // Get profile data
    const profileRef = db.collection('users').doc(req.user.uid).collection('profiles').doc(profileId);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      throw new NotFoundError('Profile not found');
    }

    const profileData = profileDoc.data();
    const birthData = profileData.birthData;

    if (!birthData) {
      throw new ValidationError('Profile does not have birth data');
    }

    // Check cache
    const cacheKey = `horoscope_profile_${profileId}_${JSON.stringify(birthData)}`;
    const cachedHoroscope = horoscopeCache.get(cacheKey);

    if (cachedHoroscope) {
      return res.json({
        horoscope: cachedHoroscope,
        profile: {
          id: profileId,
          name: profileData.name,
          relationship: profileData.relationship
        },
        cached: true
      });
    }

    // Calculate horoscope
    const horoscope = calculateHoroscope(birthData);
    const description = generateHoroscopeDescription(horoscope);

    const result = {
      ...horoscope,
      description,
      birthData: {
        date: birthData.date,
        time: birthData.time,
        location: birthData.location.name
      }
    };

    // Cache the result
    horoscopeCache.set(cacheKey, result);

    res.json({
      horoscope: result,
      profile: {
        id: profileId,
        name: profileData.name,
        relationship: profileData.relationship
      },
      cached: false,
      calculatedAt: result.calculatedAt
    });

  } catch (error) {
    next(error);
  }
});

// Get zodiac sign information
router.get('/signs', (req, res) => {
  const signs = Object.entries(ZODIAC_SIGNS).map(([index, sign]) => ({
    index: parseInt(index),
    ...sign
  }));

  res.json({
    signs,
    count: signs.length
  });
});

// Get zodiac sign details by name or index
router.get('/signs/:identifier', (req, res, next) => {
  try {
    const { identifier } = req.params;
    
    let sign = null;
    let signIndex = null;

    // Try to find by index first
    if (!isNaN(identifier)) {
      signIndex = parseInt(identifier);
      sign = ZODIAC_SIGNS[signIndex];
    } else {
      // Find by name
      const foundEntry = Object.entries(ZODIAC_SIGNS).find(([, signData]) => 
        signData.name.toLowerCase() === identifier.toLowerCase()
      );
      if (foundEntry) {
        signIndex = parseInt(foundEntry[0]);
        sign = foundEntry[1];
      }
    }

    if (!sign) {
      throw new NotFoundError('Zodiac sign not found');
    }

    res.json({
      index: signIndex,
      ...sign,
      compatibility: getSignCompatibility(signIndex)
    });

  } catch (error) {
    next(error);
  }
});

// Get planet information
router.get('/planets', (req, res) => {
  const planets = Object.entries(PLANETS).map(([key, planet]) => ({
    key,
    ...planet
  }));

  res.json({
    planets,
    count: planets.length
  });
});

// Get planet details
router.get('/planets/:planetKey', (req, res, next) => {
  try {
    const { planetKey } = req.params;
    const planet = PLANETS[planetKey.toLowerCase()];

    if (!planet) {
      throw new NotFoundError('Planet not found');
    }

    res.json({
      key: planetKey.toLowerCase(),
      ...planet
    });

  } catch (error) {
    next(error);
  }
});

// Get user's horoscope history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 10, offset = 0 } = req.query;

    const horoscopesRef = db.collection('users').doc(req.user.uid).collection('horoscopes');
    const horoscopesSnapshot = await horoscopesRef
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset))
      .get();

    const horoscopes = [];
    horoscopesSnapshot.forEach(doc => {
      horoscopes.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString()
      });
    });

    // Get total count
    const totalSnapshot = await horoscopesRef.get();
    const total = totalSnapshot.size;

    res.json({
      horoscopes,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + parseInt(limit)) < total
      }
    });

  } catch (error) {
    next(error);
  }
});

// Helper function to get sign compatibility
const getSignCompatibility = (signIndex) => {
  const compatibility = {
    high: [],
    medium: [],
    low: []
  };

  // Element-based compatibility
  const sign = ZODIAC_SIGNS[signIndex];
  if (!sign) return compatibility;

  Object.entries(ZODIAC_SIGNS).forEach(([index, otherSign]) => {
    const idx = parseInt(index);
    if (idx === signIndex) return;

    // Same element = high compatibility
    if (sign.element === otherSign.element) {
      compatibility.high.push({ index: idx, ...otherSign });
    }
    // Compatible elements
    else if (
      (sign.element === 'Oheň' && otherSign.element === 'Vzduch') ||
      (sign.element === 'Vzduch' && otherSign.element === 'Oheň') ||
      (sign.element === 'Země' && otherSign.element === 'Voda') ||
      (sign.element === 'Voda' && otherSign.element === 'Země')
    ) {
      compatibility.medium.push({ index: idx, ...otherSign });
    }
    // Less compatible elements
    else {
      compatibility.low.push({ index: idx, ...otherSign });
    }
  });

  return compatibility;
};

// Clear horoscope cache (admin endpoint - for development)
router.delete('/cache', (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Not available in production' });
  }

  horoscopeCache.flushAll();
  res.json({ message: 'Horoscope cache cleared' });
});

export default router;