const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { asyncHandler } = require('../middleware/errorHandler');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// In-memory user storage for demo (replace with database in production)
const users = new Map();

/**
 * Register new user
 */
router.post('/register', asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  // Validation
  if (!email || !password || !name) {
    return res.status(400).json({
      error: 'Email, password, and name are required',
      code: 'MISSING_FIELDS'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: 'Password must be at least 6 characters long',
      code: 'WEAK_PASSWORD'
    });
  }

  // Check if user already exists
  if (users.has(email)) {
    return res.status(409).json({
      error: 'User already exists',
      code: 'USER_EXISTS'
    });
  }

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const userId = uuidv4();
    const user = {
      id: userId,
      email,
      password: hashedPassword,
      name,
      role: 'user',
      createdAt: new Date().toISOString(),
      isActive: true
    };

    // Store user
    users.set(email, user);

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Failed to register user',
      code: 'REGISTRATION_ERROR'
    });
  }
}));

/**
 * Login user
 */
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required',
      code: 'MISSING_CREDENTIALS'
    });
  }

  try {
    // Find user
    const user = users.get(email);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        error: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Failed to login',
      code: 'LOGIN_ERROR'
    });
  }
}));

/**
 * Get current user profile
 */
router.get('/profile', asyncHandler(async (req, res) => {
  const userId = req.user.id;

  try {
    // Find user by ID
    let user = null;
    for (const [email, userData] of users.entries()) {
      if (userData.id === userId) {
        user = userData;
        break;
      }
    }

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      error: 'Failed to get user profile',
      code: 'PROFILE_ERROR'
    });
  }
}));

/**
 * Update user profile
 */
router.put('/profile', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { name, email } = req.body;

  try {
    // Find user by ID
    let user = null;
    let userEmail = null;
    for (const [emailKey, userData] of users.entries()) {
      if (userData.id === userId) {
        user = userData;
        userEmail = emailKey;
        break;
      }
    }

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Update user data
    if (name) user.name = name;
    if (email && email !== userEmail) {
      // Check if new email is already taken
      if (users.has(email)) {
        return res.status(409).json({
          error: 'Email already in use',
          code: 'EMAIL_TAKEN'
        });
      }
      
      // Remove old email entry and add new one
      users.delete(userEmail);
      user.email = email;
      users.set(email, user);
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      error: 'Failed to update profile',
      code: 'UPDATE_ERROR'
    });
  }
}));

/**
 * Change password
 */
router.put('/password', asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  // Validation
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: 'Current password and new password are required',
      code: 'MISSING_PASSWORDS'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      error: 'New password must be at least 6 characters long',
      code: 'WEAK_PASSWORD'
    });
  }

  try {
    // Find user by ID
    let user = null;
    let userEmail = null;
    for (const [emailKey, userData] of users.entries()) {
      if (userData.id === userId) {
        user = userData;
        userEmail = emailKey;
        break;
      }
    }

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Current password is incorrect',
        code: 'INVALID_CURRENT_PASSWORD'
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedNewPassword;

    // Update user
    users.set(userEmail, user);

    res.json({
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({
      error: 'Failed to change password',
      code: 'PASSWORD_CHANGE_ERROR'
    });
  }
}));

/**
 * Logout (client-side token removal)
 */
router.post('/logout', asyncHandler(async (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  // by removing the token. This endpoint is for consistency.
  res.json({
    message: 'Logout successful'
  });
}));

/**
 * Verify token
 */
router.get('/verify', asyncHandler(async (req, res) => {
  // If we reach this point, the token is valid (middleware already verified)
  res.json({
    valid: true,
    user: req.user
  });
}));

module.exports = router;
