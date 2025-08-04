// routes/aiAstrologer.js
import express from 'express';
import axios from 'axios';
import { db } from '../server.js';
import { calculateHoroscope } from '../utils/astroUtils.js';
import { ValidationError, NotFoundError, APIError } from '../middleware/errorHandler.js';

const router = express.Router();

// Predefined questions by life area
const LIFE_AREAS = {
  career: {
    name: 'Kariéra',
    icon: '💼',
    questions: [
      { id: 'career_1', text: 'Je vhodná změna práce v blízké budoucnosti?' },
      { id: 'career_2', text: 'Jaké jsou mé největší profesní silné stránky?' },
      { id: 'career_3', text: 'Jak mohu zlepšit své vztahy s kolegy?' },
      { id: 'career_4', text: 'Je správný čas požádat o povýšení?' },
      { id: 'career_5', text: 'Jaký typ práce by mi nejvíce vyhovoval?' },
      { id: 'career_6', text: 'Jak překonat stres v zaměstnání?' },
      { id: 'career_7', text: 'Měla bych začít podnikat?' },
      { id: 'career_8', text: 'Jaké vzdělání by mi pomohlo v kariéře?' }
    ]
  },
  relationships: {
    name: 'Vztahy',
    icon: '💕',
    questions: [
      { id: 'rel_1', text: 'Jak zlepšit komunikaci s partnerem?' },
      { id: 'rel_2', text: 'Je můj současný vztah dlouhodobě udržitelný?' },
      { id: 'rel_3', text: 'Jak najít lásku, pokud jsem single?' },
      { id: 'rel_4', text: 'Jaké jsou mé největší výzvy ve vztazích?' },
      { id: 'rel_5', text: 'Jak řešit konflikty v partnerství?' },
      { id: 'rel_6', text: 'Je správný čas pro zásnuby/svatbu?' },
      { id: 'rel_7', text: 'Jak budovat důvěru ve vztahu?' },
      { id: 'rel_8', text: 'Jaký typ partnera by mi vyhovoval?' }
    ]
  },
  personal: {
    name: 'Osobnost',
    icon: '🌟',
    questions: [
      { id: 'pers_1', text: 'Jaké jsou mé skryté talenty?' },
      { id: 'pers_2', text: 'Jak mohu být více sebevědomá?' },
      { id: 'pers_3', text: 'Co mě nejvíce motivuje v životě?' },
      { id: 'pers_4', text: 'Jak překonat své strachy a obavy?' },
      { id: 'pers_5', text: 'Jaká je má životní cesta a účel?' },
      { id: 'pers_6', text: 'Jak najít vnitřní klid a rovnováhu?' },
      { id: 'pers_7', text: 'V čem bych se měla více rozvíjet?' },
      { id: 'pers_8', text: 'Jak lépe pochopit samu sebe?' }
    ]
  },
  health: {
    name: 'Zdraví',
    icon: '🌿',
    questions: [
      { id: 'health_1', text: 'Jak zlepšit své celkové zdraví a vitalitu?' },
      { id: 'health_2', text: 'Jaký sport nebo pohyb by mi vyhovoval?' },
      { id: 'health_3', text: 'Jak lépe zvládat stres a napětí?' },
      { id: 'health_4', text: 'Jaké návyky bych měla změnit?' },
      { id: 'health_5', text: 'Jak zlepšit kvalitu spánku?' },
      { id: 'health_6', text: 'Jaká relaxační technika by mi pomohla?' },
      { id: 'health_7', text: 'Jak posílit imunitní systém přirozeně?' },
      { id: 'health_8', text: 'Jaký vliv mají planety na mé zdraví?' }
    ]
  },
  finances: {
    name: 'Finance',
    icon: '💰',
    questions: [
      { id: 'fin_1', text: 'Jak zlepšit svou finanční situaci?' },
      { id: 'fin_2', text: 'Je vhodná doba pro větší investici?' },
      { id: 'fin_3', text: 'Jak lépe hospodařit s penězi?' },
      { id: 'fin_4', text: 'Jaké jsou mé finanční silné stránky?' },
      { id: 'fin_5', text: 'Měla bych změnit způsob spoření?' },
      { id: 'fin_6', text: 'Jak překonat finanční obavy?' },
      { id: 'fin_7', text: 'Je správný čas na novou půjčku?' },
      { id: 'fin_8', text: 'Jaké příležitosti k výdělku přicházejí?' }
    ]
  }
};

// Get all life areas and questions
router.get('/questions', (req, res) => {
  res.json({
    lifeAreas: LIFE_AREAS,
    totalQuestions: Object.values(LIFE_AREAS).reduce((sum, area) => sum + area.questions.length, 0)
  });
});

// Get questions for specific life area
router.get('/questions/:areaKey', (req, res, next) => {
  try {
    const { areaKey } = req.params;
    const area = LIFE_AREAS[areaKey];

    if (!area) {
      throw new NotFoundError('Life area not found');
    }

    res.json({
      area: {
        key: areaKey,
        ...area
      }
    });
  } catch (error) {
    next(error);
  }
});

// Ask AI astrologer a question
router.post('/ask', async (req, res, next) => {
  try {
    const { questionId } = req.body;

    if (!questionId) {
      throw new ValidationError('Question ID is required');
    }

    // Find the question
    let question = null;
    let lifeArea = null;

    for (const [areaKey, area] of Object.entries(LIFE_AREAS)) {
      const foundQuestion = area.questions.find(q => q.id === questionId);
      if (foundQuestion) {
        question = foundQuestion;
        lifeArea = { key: areaKey, ...area };
        break;
      }
    }

    if (!question) {
      throw new ValidationError('Invalid question ID');
    }

    // Get user's birth data and horoscope
    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new NotFoundError('User not found');
    }

    const userData = userDoc.data();
    if (!userData.birthData) {
      return res.status(400).json({
        error: 'Birth data required',
        code: 'NO_BIRTH_DATA',
        message: 'Please complete your profile with birth information to use AI Astrologer.'
      });
    }

    // Calculate user's horoscope
    const horoscope = calculateHoroscope(userData.birthData);

    // Create structured prompt for Gemini
    const prompt = createAstrologicalPrompt(question.text, horoscope, userData);

    // Call Gemini API
    const response = await callGeminiAPI(prompt);

    // Save query and response
    const queryData = {
      userId: req.user.uid,
      questionId: question.id,
      questionText: question.text,
      lifeArea: lifeArea.key,
      lifeAreaName: lifeArea.name,
      response: response.text,
      horoscopeData: {
        sun: horoscope.sun,
        moon: horoscope.moon,
        ascendant: horoscope.ascendant
      },
      createdAt: new Date(),
      tokens: response.tokens || null
    };

    const queryRef = await userRef.collection('aiQueries').add(queryData);

    res.json({
      id: queryRef.id,
      question: {
        id: question.id,
        text: question.text,
        lifeArea: lifeArea
      },
      response: response.text,
      createdAt: queryData.createdAt.toISOString(),
      tokens: response.tokens
    });

  } catch (error) {
    if (error.name === 'APIError') {
      next(error);
    } else {
      next(new APIError(error.message || 'Failed to get AI response', 500));
    }
  }
});

// Get user's query history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 20, lifeArea } = req.query;

    let queriesRef = db.collection('users').doc(req.user.uid).collection('aiQueries')
      .orderBy('createdAt', 'desc');

    if (lifeArea) {
      queriesRef = queriesRef.where('lifeArea', '==', lifeArea);
    }

    const queriesSnapshot = await queriesRef.limit(parseInt(limit)).get();

    const queries = [];
    queriesSnapshot.forEach(doc => {
      const data = doc.data();
      queries.push({
        id: doc.id,
        questionId: data.questionId,
        questionText: data.questionText,
        lifeArea: data.lifeArea,
        lifeAreaName: data.lifeAreaName,
        response: data.response,
        createdAt: data.createdAt?.toDate()?.toISOString(),
        tokens: data.tokens
      });
    });

    res.json({
      queries,
      count: queries.length,
      hasMore: queries.length === parseInt(limit)
    });

  } catch (error) {
    next(error);
  }
});

// Get recent queries for dashboard
router.get('/recent', async (req, res, next) => {
  try {
    const queriesRef = db.collection('users').doc(req.user.uid).collection('aiQueries');
    const queriesSnapshot = await queriesRef
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get();

    const queries = [];
    queriesSnapshot.forEach(doc => {
      const data = doc.data();
      queries.push({
        id: doc.id,
        question: data.questionText,
        lifeArea: data.lifeAreaName,
        createdAt: data.createdAt?.toDate()?.toISOString()
      });
    });

    res.json({
      queries
    });

  } catch (error) {
    next(error);
  }
});

// Get specific query details
router.get('/query/:queryId', async (req, res, next) => {
  try {
    const { queryId } = req.params;

    const queryRef = db.collection('users').doc(req.user.uid).collection('aiQueries').doc(queryId);
    const queryDoc = await queryRef.get();

    if (!queryDoc.exists) {
      throw new NotFoundError('Query not found');
    }

    const data = queryDoc.data();
    res.json({
      id: queryDoc.id,
      questionId: data.questionId,
      questionText: data.questionText,
      lifeArea: data.lifeArea,
      lifeAreaName: data.lifeAreaName,
      response: data.response,
      horoscopeData: data.horoscopeData,
      createdAt: data.createdAt?.toDate()?.toISOString(),
      tokens: data.tokens
    });

  } catch (error) {
    next(error);
  }
});

// Create structured prompt for Gemini API
const createAstrologicalPrompt = (question, horoscope, userData) => {
  const prompt = `Jsi zkušený astrolog s 20letou praxí. Pomáháš ženám porozumět sobě prostřednictvím astrologie.

KONTEXT KLIENTKY:
- Jméno: ${userData.displayName || 'Klientka'}
- Slunce: ${horoscope.sun.sign} (${horoscope.sun.element})
- Měsíc: ${horoscope.moon.sign} (${horoscope.moon.element})
- Ascendent: ${horoscope.ascendant.sign} (${horoscope.ascendant.element})

OTÁZKA KLIENTKY:
"${question}"

INSTRUKCE:
1. Poskytni empatickou, pozitivní a užitečnou odpověď
2. Použij astrologické znalosti, ale vysvětli je srozumitelně
3. Zaměř se na praktické rady a pozitivní možnosti
4. Buď konkrétní a osobní
5. Odpověď omeš na 200-300 slov
6. Nezmiňuj žádné negativní předpovědi nebo varování
7. Zaměř se na posílení sebevědomí a osobní růst

Odpověz jako zkušená astroložka mluvící přímo ke klientce (oslovuj ji "ty").`;

  return prompt;
};

// Call Gemini API
const callGeminiAPI = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new APIError('Gemini API key not configured', 500);
  }

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 500,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000 // 30 second timeout
      }
    );

    if (!response.data.candidates || response.data.candidates.length === 0) {
      throw new APIError('No response from AI service', 500);
    }

    const candidate = response.data.candidates[0];
    
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
      throw new APIError('Invalid response format from AI service', 500);
    }

    return {
      text: candidate.content.parts[0].text,
      tokens: response.data.usageMetadata || null
    };

  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 429) {
      throw new APIError('AI service rate limit exceeded. Please try again later.', 429);
    }
    
    if (error.response?.status === 400) {
      throw new APIError('Invalid request to AI service', 400);
    }
    
    if (error.code === 'ECONNABORTED') {
      throw new APIError('AI service timeout. Please try again.', 408);
    }
    
    throw new APIError('Failed to get response from AI service', 500);
  }
};

export default router;