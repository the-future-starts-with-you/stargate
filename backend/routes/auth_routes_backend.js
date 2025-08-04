// routes/auth.js
import express from 'express';
import { auth } from '../server.js';

const router = express.Router();

// Verify token endpoint
router.post('/verify', async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        error: 'Token is required',
        code: 'NO_TOKEN'
      });
    }

    // Verify the Firebase ID token
    const decodedToken = await auth.verifyIdToken(token);

    res.json({
      valid: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
      picture: decodedToken.picture,
      emailVerified: decodedToken.email_verified,
      expiresAt: new Date(decodedToken.exp * 1000).toISOString()
    });

  } catch (error) {
    console.error('Token verification error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        valid: false,
        error: 'Token has expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({
        valid: false,
        error: 'Token has been revoked',
        code: 'TOKEN_REVOKED'
      });
    }
    
    if (error.code === 'auth/invalid-id-token') {
      return res.status(401).json({
        valid: false,
        error: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    res.status(401).json({
      valid: false,
      error: 'Token verification failed',
      code: 'VERIFICATION_FAILED'
    });
  }
});

// Get user info endpoint
router.get('/user', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        error: 'Authorization header required'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await auth.verifyIdToken(token);

    // Get additional user info from Firebase Auth
    const userRecord = await auth.getUser(decodedToken.uid);

    res.json({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName,
      photoURL: userRecord.photoURL,
      emailVerified: userRecord.emailVerified,
      disabled: userRecord.disabled,
      metadata: {
        creationTime: userRecord.metadata.creationTime,
        lastSignInTime: userRecord.metadata.lastSignInTime,
        lastRefreshTime: userRecord.metadata.lastRefreshTime
      },
      providerData: userRecord.providerData.map(provider => ({
        uid: provider.uid,
        displayName: provider.displayName,
        email: provider.email,
        photoURL: provider.photoURL,
        providerId: provider.providerId
      }))
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(401).json({
      error: 'Failed to get user information'
    });
  }
});

// Revoke refresh tokens (sign out from all devices)
router.post('/revoke', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        error: 'Authorization header required'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await auth.verifyIdToken(token);

    // Revoke all refresh tokens for the user
    await auth.revokeRefreshTokens(decodedToken.uid);

    res.json({
      message: 'Refresh tokens revoked successfully',
      uid: decodedToken.uid
    });

  } catch (error) {
    console.error('Revoke tokens error:', error);
    res.status(500).json({
      error: 'Failed to revoke refresh tokens'
    });
  }
});

// Delete user account
router.delete('/account', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        error: 'Authorization header required'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await auth.verifyIdToken(token);

    // Delete user from Firebase Auth
    await auth.deleteUser(decodedToken.uid);

    // Note: In a production app, you'd also want to:
    // 1. Delete all user data from Firestore
    // 2. Cancel any subscriptions
    // 3. Clean up any other resources

    res.json({
      message: 'User account deleted successfully',
      uid: decodedToken.uid
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      error: 'Failed to delete user account'
    });
  }
});

// Health check for auth service
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Firebase Auth',
    timestamp: new Date().toISOString()
  });
});

export default router;