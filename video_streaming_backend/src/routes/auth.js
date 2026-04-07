const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { generateToken } = require('../config/jwt');

// Register User
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, hashedPassword, name]
    );

    const token = generateToken(result.rows[0]);
    res.status(201).json({
      message: 'User registered successfully',
      user: result.rows[0],
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// Login User (Email/Password)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Social Login (Google, Facebook, Apple)
router.post('/social-login', async (req, res) => {
  try {
    const { provider, provider_id, email, name, profile_image } = req.body;

    if (!provider || !provider_id || !email) {
      return res.status(400).json({ message: 'Provider, provider_id, and email are required' });
    }

    let user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0) {
      const result = await pool.query(
        'INSERT INTO users (email, provider, provider_id, name, profile_image) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, role',
        [email, provider, provider_id, name, profile_image]
      );
      user = result;
    }

    const token = generateToken(user.rows[0]);
    res.json({
      message: 'Social login successful',
      user: user.rows[0],
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Social login failed', error: error.message });
  }
});

module.exports = router;
