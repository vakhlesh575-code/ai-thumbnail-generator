import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getOne, runQuery } from '../db/index.js';
import { generateToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// User Registration
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await getOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = `usr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const initialCredits = parseInt(process.env.INITIAL_FREE_CREDITS || '50', 10);
    const displayName = name ? name.trim() : email.split('@')[0];

    await runQuery(
      'INSERT INTO users (id, email, password_hash, name, credits) VALUES (?, ?, ?, ?, ?)',
      [userId, email.toLowerCase().trim(), passwordHash, displayName, initialCredits]
    );

    const newUser = {
      id: userId,
      email: email.toLowerCase().trim(),
      name: displayName,
      credits: initialCredits,
      created_at: new Date().toISOString()
    };

    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Account created successfully',
      user: newUser,
      token
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Failed to create account. Please try again.' });
  }
});

// User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await getOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      credits: user.credits,
      created_at: user.created_at
    };

    const token = generateToken(userData);

    res.json({
      message: 'Login successful',
      user: userData,
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to log in. Please try again.' });
  }
});

// Get Current Authenticated User & Real Balance
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await getOne('SELECT id, email, name, credits, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Update Profile
router.post('/update-profile', requireAuth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name cannot be empty' });
    }

    await runQuery('UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [name.trim(), req.user.id]);
    const updated = await getOne('SELECT id, email, name, credits, created_at FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: 'Profile updated successfully', user: updated });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change Password
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await getOne('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await runQuery('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newHash, req.user.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// Update Custom Nano Banana API Credentials
router.post('/ai-config', requireAuth, async (req, res) => {
  try {
    const { apiKey, apiEndpoint } = req.body;
    if (apiKey !== undefined) process.env.NANO_BANANA_API_KEY = apiKey.trim();
    if (apiEndpoint !== undefined) process.env.NANO_BANANA_API_ENDPOINT = apiEndpoint.trim();

    res.json({
      message: 'Nano Banana AI configuration updated successfully',
      hasApiKey: !!process.env.NANO_BANANA_API_KEY,
      apiEndpoint: process.env.NANO_BANANA_API_ENDPOINT || 'https://api.nanobanana.ai/v1/generate'
    });
  } catch (err) {
    console.error('AI config error:', err);
    res.status(500).json({ error: 'Failed to update AI configuration' });
  }
});

export default router;
