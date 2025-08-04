// routes/user.js
import express from 'express';
import Joi from 'joi';
import { db } from '../server.js';
import { ValidationError, NotFoundError } from '../middleware/errorHandler.js';

const router = express.Router();

// Validation schemas
const birthDataSchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  time: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
  location: Joi.object({
    name: Joi.string().required(),
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),
    timezone: Joi.string().required(),
  }).required(),
});

const profileSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  relationship: Joi.string().valid('partner', 'friend', 'family', 'other').required(),
  birthData: birthDataSchema.required(),
});

// Get user profile
router.get('/profile', async (req, res, next) => {
  try {
    const userRef = db.collection('users').doc(req.user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      throw new NotFoundError('User profile not found');
    }

    const userData = userDoc.data();
    
    // Remove sensitive data before sending
    delete userData.createdAt;
    
    res.json({
      profile: userData,
      lastUpdated: userDoc.updateTime?.toDate()?.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', async (req, res, next) => {
  try {
    const { displayName, hasCompletedOnboarding, birthData } = req.body;
    
    const updates = {};
    
    if (displayName !== undefined) {
      if (typeof displayName !== 'string' || displayName.length > 100) {
        throw new ValidationError('Display name must be a string with max 100 characters');
      }
      updates.displayName = displayName;
    }
    
    if (hasCompletedOnboarding !== undefined) {
      if (typeof hasCompletedOnboarding !== 'boolean') {
        throw new ValidationError('hasCompletedOnboarding must be a boolean');
      }
      updates.hasCompletedOnboarding = hasCompletedOnboarding;
    }
    
    if (birthData !== undefined) {
      const { error } = birthDataSchema.validate(birthData);
      if (error) {
        throw new ValidationError('Invalid birth data', error.details);
      }
      updates.birthData = birthData;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'No valid updates provided',
        code: 'NO_UPDATES'
      });
    }

    updates.updatedAt = new Date();

    const userRef = db.collection('users').doc(req.user.uid);
    await userRef.update(updates);

    res.json({
      message: 'Profile updated successfully',
      updates: Object.keys(updates).filter(key => key !== 'updatedAt'),
    });
  } catch (error) {
    next(error);
  }
});

// Get user's saved profiles
router.get('/profiles', async (req, res, next) => {
  try {
    const profilesRef = db.collection('users').doc(req.user.uid).collection('profiles');
    const profilesSnapshot = await profilesRef.orderBy('createdAt', 'desc').get();

    const profiles = [];
    profilesSnapshot.forEach(doc => {
      profiles.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString(),
        updatedAt: doc.data().updatedAt?.toDate()?.toISOString(),
      });
    });

    res.json({
      profiles,
      count: profiles.length,
    });
  } catch (error) {
    next(error);
  }
});

// Add new profile
router.post('/profiles', async (req, res, next) => {
  try {
    const { error, value } = profileSchema.validate(req.body);
    if (error) {
      throw new ValidationError('Invalid profile data', error.details);
    }

    const { name, relationship, birthData } = value;

    // Check if profile with same name already exists
    const existingRef = db.collection('users').doc(req.user.uid).collection('profiles');
    const existingSnapshot = await existingRef.where('name', '==', name).limit(1).get();
    
    if (!existingSnapshot.empty) {
      return res.status(409).json({
        error: 'Profile with this name already exists',
        code: 'PROFILE_EXISTS'
      });
    }

    const newProfile = {
      name,
      relationship,
      birthData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const profileRef = await existingRef.add(newProfile);

    res.status(201).json({
      message: 'Profile created successfully',
      profile: {
        id: profileRef.id,
        ...newProfile,
        createdAt: newProfile.createdAt.toISOString(),
        updatedAt: newProfile.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update existing profile
router.put('/profiles/:profileId', async (req, res, next) => {
  try {
    const { profileId } = req.params;
    const { error, value } = profileSchema.validate(req.body);
    
    if (error) {
      throw new ValidationError('Invalid profile data', error.details);
    }

    const profileRef = db.collection('users').doc(req.user.uid).collection('profiles').doc(profileId);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      throw new NotFoundError('Profile not found');
    }

    const { name, relationship, birthData } = value;

    // Check if another profile with same name exists (excluding current one)
    if (name !== profileDoc.data().name) {
      const existingRef = db.collection('users').doc(req.user.uid).collection('profiles');
      const existingSnapshot = await existingRef.where('name', '==', name).limit(1).get();
      
      if (!existingSnapshot.empty && existingSnapshot.docs[0].id !== profileId) {
        return res.status(409).json({
          error: 'Profile with this name already exists',
          code: 'PROFILE_EXISTS'
        });
      }
    }

    const updates = {
      name,
      relationship,
      birthData,
      updatedAt: new Date(),
    };

    await profileRef.update(updates);

    res.json({
      message: 'Profile updated successfully',
      profile: {
        id: profileId,
        ...updates,
        createdAt: profileDoc.data().createdAt?.toDate()?.toISOString(),
        updatedAt: updates.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Delete profile
router.delete('/profiles/:profileId', async (req, res, next) => {
  try {
    const { profileId } = req.params;
    
    const profileRef = db.collection('users').doc(req.user.uid).collection('profiles').doc(profileId);
    const profileDoc = await profileRef.get();

    if (!profileDoc.exists) {
      throw new NotFoundError('Profile not found');
    }

    await profileRef.delete();

    res.json({
      message: 'Profile deleted successfully',
      profileId,
    });
  } catch (error) {
    next(error);
  }
});

export default router;