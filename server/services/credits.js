import { getOne, runQuery } from '../db/index.js';

export class CreditService {
  /**
   * Get user current credit balance
   */
  static async getBalance(userId) {
    const user = await getOne('SELECT credits FROM users WHERE id = ?', [userId]);
    if (!user) throw new Error('User not found');
    return user.credits;
  }

  /**
   * Check if user has sufficient credits
   */
  static async hasSufficientCredits(userId, requiredCredits = 3) {
    const balance = await this.getBalance(userId);
    return balance >= requiredCredits;
  }

  /**
   * Atomically deduct credits from user account
   */
  static async deductCredits(userId, amount = 3) {
    const user = await getOne('SELECT credits FROM users WHERE id = ?', [userId]);
    if (!user) throw new Error('User not found');
    if (user.credits < amount) {
      const err = new Error(`Insufficient credits. Required: ${amount}, Available: ${user.credits}`);
      err.statusCode = 402;
      err.code = 'INSUFFICIENT_CREDITS';
      throw err;
    }

    const updated = await runQuery(
      'UPDATE users SET credits = credits - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND credits >= ?',
      [amount, userId, amount]
    );

    if (updated.changes === 0) {
      const err = new Error('Credit deduction failed due to balance conflict');
      err.statusCode = 409;
      throw err;
    }

    const newBalance = await this.getBalance(userId);
    return { previousBalance: user.credits, newBalance, deducted: amount };
  }

  /**
   * Refund credits in case of generation failure
   */
  static async refundCredits(userId, amount = 3, reason = 'generation_failed') {
    await runQuery(
      'UPDATE users SET credits = credits + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [amount, userId]
    );
    console.log(`[CreditService] Refunded ${amount} credits to user ${userId}. Reason: ${reason}`);
    return await this.getBalance(userId);
  }

  /**
   * Add purchased credits and record transaction
   */
  static async addPurchasedCredits(userId, amountPaid, creditsToAdd, transactionId, provider = 'mock_checkout') {
    await runQuery(
      'UPDATE users SET credits = credits + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [creditsToAdd, userId]
    );

    await runQuery(
      'INSERT INTO transactions (id, user_id, amount, credits, status, provider, created_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)',
      [transactionId, userId, amountPaid, creditsToAdd, 'completed', provider]
    );

    return await this.getBalance(userId);
  }
}

export default CreditService;
