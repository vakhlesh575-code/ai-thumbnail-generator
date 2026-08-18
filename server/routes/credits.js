import express from 'express';
import crypto from 'crypto';
import { requireAuth } from '../middleware/auth.js';
import { CreditService } from '../services/credits.js';
import { getAll } from '../db/index.js';

const router = express.Router();

// Defined Pricing Catalog
const CREDIT_PACKAGES = [
  { id: 'pkg_starter', name: 'Starter Pack', amount: 1, credits: 10, badge: 'Popular Trial', costPerCredit: '$0.10' },
  { id: 'pkg_creator', name: 'Creator Pack', amount: 5, credits: 50, badge: 'Most Popular', costPerCredit: '$0.10' },
  { id: 'pkg_pro', name: 'Pro Studio Pack', amount: 10, credits: 100, badge: 'Best Value', costPerCredit: '$0.10' },
  { id: 'pkg_agency', name: 'Agency Power Pack', amount: 25, credits: 250, badge: 'High Volume', costPerCredit: '$0.10' }
];

// Get Credit Packages Catalog
router.get('/packages', (req, res) => {
  res.json({
    packages: CREDIT_PACKAGES,
    paymentStatus: 'demo_sandbox_mode', // Clearly indicated payment state
    costPerGeneration: parseInt(process.env.CREDIT_COST_PER_GENERATION || '3', 10)
  });
});

// Get User's Live Credit Balance
router.get('/balance', requireAuth, async (req, res) => {
  try {
    const balance = await CreditService.getBalance(req.user.id);
    res.json({ credits: balance });
  } catch (err) {
    console.error('Get balance error:', err);
    res.status(500).json({ error: 'Failed to retrieve balance' });
  }
});

// Purchase Credits Action (Demo Sandbox Checkout)
router.post('/purchase', requireAuth, async (req, res) => {
  try {
    const { packageId } = req.body;
    const selectedPackage = CREDIT_PACKAGES.find(p => p.id === packageId);

    if (!selectedPackage) {
      return res.status(400).json({ error: 'Invalid credit package selected' });
    }

    const transactionId = `txn_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    // Add credits to user's account and record transaction
    const newBalance = await CreditService.addPurchasedCredits(
      req.user.id,
      selectedPackage.amount,
      selectedPackage.credits,
      transactionId,
      'demo_checkout'
    );

    res.status(201).json({
      message: `Successfully added ${selectedPackage.credits} credits to your account!`,
      creditsAdded: selectedPackage.credits,
      amountPaid: selectedPackage.amount,
      newBalance,
      transactionId
    });
  } catch (err) {
    console.error('Purchase error:', err);
    res.status(500).json({ error: 'Failed to process credit purchase' });
  }
});

// Get User's Transaction History
router.get('/transactions', requireAuth, async (req, res) => {
  try {
    const transactions = await getAll(
      'SELECT id, amount, credits, status, provider, created_at FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json({ transactions });
  } catch (err) {
    console.error('Transactions history error:', err);
    res.status(500).json({ error: 'Failed to retrieve transaction history' });
  }
});

export default router;
