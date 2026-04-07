const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const pool = require('../config/database');
const authMiddleware = require('../middleware/authMiddleware');

// Get user subscription (Protected)
router.get('/user/subscription', authMiddleware, async (req, res) => {
  try {
    const { user } = req;

    const result = await pool.query('SELECT * FROM subscriptions WHERE user_id = $1', [user.id]);

    res.json(result.rows[0] || { plan: 'free', status: 'active' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch subscription', error: error.message });
  }
});

// Create payment intent (Protected)
router.post('/create-payment-intent', authMiddleware, async (req, res) => {
  try {
    const { plan } = req.body;
    const { user } = req;

    const plans = {
      monthly: { amount: 999, name: 'Monthly Premium' },
      yearly: { amount: 9999, name: 'Yearly Premium' },
    };

    if (!plans[plan]) {
      return res.status(400).json({ message: 'Invalid plan' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: plans[plan].amount,
      currency: 'usd',
      metadata: {
        userId: user.id,
        plan: plan,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      publicKey: process.env.STRIPE_PUBLIC_KEY,
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment intent creation failed', error: error.message });
  }
});

// Confirm payment (Protected)
router.post('/confirm-payment', authMiddleware, async (req, res) => {
  try {
    const { paymentIntentId, plan } = req.body;
    const { user } = req;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not successful' });
    }

    // Update user subscription in database
    const existingSubscription = await pool.query(
      'SELECT * FROM subscriptions WHERE user_id = $1',
      [user.id]
    );

    if (existingSubscription.rows.length > 0) {
      await pool.query(
        'UPDATE subscriptions SET plan = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE user_id = $3',
        [plan, 'active', user.id]
      );
    } else {
      await pool.query(
        'INSERT INTO subscriptions (user_id, plan, status, stripe_subscription_id) VALUES ($1, $2, $3, $4)',
        [user.id, plan, 'active', paymentIntent.id]
      );
    }

    // Update user role to premium
    await pool.query('UPDATE users SET subscription_plan = $1 WHERE id = $2', [plan, user.id]);

    res.json({
      message: 'Payment confirmed and subscription updated',
      subscription: { plan, status: 'active' },
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment confirmation failed', error: error.message });
  }
});

// Cancel subscription (Protected)
router.post('/cancel', authMiddleware, async (req, res) => {
  try {
    const { user } = req;

    await pool.query(
      'UPDATE subscriptions SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
      ['cancelled', user.id]
    );

    await pool.query('UPDATE users SET subscription_plan = $1 WHERE id = $2', ['free', user.id]);

    res.json({ message: 'Subscription cancelled' });
  } catch (error) {
    res.status(500).json({ message: 'Cancellation failed', error: error.message });
  }
});

module.exports = router;
