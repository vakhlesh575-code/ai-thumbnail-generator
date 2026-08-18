import store from '../store.js';
import API from '../api.js';

export class CreditsView {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  async render() {
    if (!this.container) return;

    const state = store.getState();

    this.container.innerHTML = `
      <!-- Hero Balance Card -->
      <div class="credits-hero-card">
        <div>
          <div style="font-size: 12px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; letter-spacing: 0.5px;">Available Credit Balance</div>
          <div style="display: flex; align-items: baseline; gap: var(--space-3); margin-top: 4px;">
            <span class="mono" style="font-size: 44px; font-weight: 900; color: var(--accent-banana);">${state.creditBalance}</span>
            <span style="color: var(--text-secondary); font-size: 16px;">Credits</span>
          </div>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">1 Thumbnail Generation = 3 Credits (${Math.floor(state.creditBalance / 3)} generations available)</p>
        </div>
        <div class="micro-pill" style="border-color: var(--accent-banana); color: var(--accent-banana); font-weight: 700;">
          <span>Nano Banana Engine Tier</span>
        </div>
      </div>

      <!-- Pricing Catalog Grid -->
      <div style="margin-bottom: var(--space-4);">
        <h3 style="font-size: 22px; margin-bottom: 4px;">Purchase Generation Credits</h3>
        <p style="color: var(--text-secondary); font-size: 14px;">Instant credit allocation. Simple, transparent pricing with no recurring monthly lock-in.</p>
      </div>

      <div class="credits-pricing-grid" id="pricing-grid-container">
        <div style="grid-column: 1 / -1; text-align: center; padding: 20px; color: var(--text-muted);">Loading pricing tiers...</div>
      </div>

      <!-- Transaction History Table -->
      <div style="margin-top: var(--space-12);">
        <h3 style="font-size: 20px; margin-bottom: var(--space-4);">Billing & Transaction History</h3>
        <div style="background: var(--bg-surface-1); border: 1px solid var(--glass-border); border-radius: var(--radius-lg); overflow: hidden;">
          <div id="transactions-container" style="padding: 24px;">
            Loading transactions...
          </div>
        </div>
      </div>
    `;

    await this.loadPricingAndTransactions();
  }

  async loadPricingAndTransactions() {
    const grid = document.getElementById('pricing-grid-container');
    const txContainer = document.getElementById('transactions-container');

    try {
      const packagesRes = await API.getCreditPackages();
      const packages = packagesRes.packages || [];

      if (grid) {
        grid.innerHTML = packages.map((pkg, idx) => `
          <div class="pricing-tier-card ${idx === 1 ? 'featured' : ''}">
            ${pkg.badge ? `<div class="tier-badge">${pkg.badge}</div>` : ''}
            <div>
              <div style="font-size: 16px; font-weight: 700;">${pkg.name}</div>
              <div class="tier-price-val">$${pkg.amount}</div>
              <div class="tier-credits-count">+${pkg.credits} Credits</div>
              <div class="tier-unit-cost">${pkg.costPerCredit} / credit</div>
            </div>
            <button type="button" class="btn ${idx === 1 ? 'btn-banana' : 'btn-secondary'} buy-pack-btn" data-id="${pkg.id}" data-amount="${pkg.amount}" data-credits="${pkg.credits}" style="width: 100%;">
              Buy Now
            </button>
          </div>
        `).join('');

        grid.querySelectorAll('.buy-pack-btn').forEach(btn => {
          btn.onclick = () => {
            const pkgId = btn.getAttribute('data-id');
            const amount = btn.getAttribute('data-amount');
            const credits = btn.getAttribute('data-credits');
            this.showCheckoutModal({ id: pkgId, amount, credits });
          };
        });
      }

      // Load Transactions
      const txRes = await API.getTransactions();
      const txs = txRes.transactions || [];

      if (txContainer) {
        if (txs.length === 0) {
          txContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 40px 20px;">
              <p style="font-size: 14px;">No transactions yet.</p>
              <p style="font-size: 12px; margin-top: 4px;">When you top up credits, receipt details will be displayed here.</p>
            </div>
          `;
        } else {
          txContainer.innerHTML = `
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">
              <thead>
                <tr style="border-bottom: 1px solid var(--glass-border); color: var(--text-muted);">
                  <th style="padding: 12px 16px;">Reference</th>
                  <th style="padding: 12px 16px;">Amount</th>
                  <th style="padding: 12px 16px;">Credits</th>
                  <th style="padding: 12px 16px;">Status</th>
                  <th style="padding: 12px 16px;">Date</th>
                </tr>
              </thead>
              <tbody>
                ${txs.map(tx => `
                  <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                    <td class="mono" style="padding: 12px 16px; font-size: 11px;">${tx.id}</td>
                    <td style="padding: 12px 16px; font-weight: 700;">$${tx.amount.toFixed(2)}</td>
                    <td style="padding: 12px 16px; color: var(--accent-banana); font-weight: 700;">+${tx.credits}</td>
                    <td style="padding: 12px 16px;"><span class="micro-pill" style="color: var(--accent-success); border-color: var(--accent-success);">${tx.status}</span></td>
                    <td style="padding: 12px 16px; color: var(--text-muted);">${new Date(tx.created_at).toLocaleDateString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `;
        }
      }
    } catch (err) {
      if (grid) grid.innerHTML = `<div style="color: var(--accent-error);">Failed to load pricing: ${err.message}</div>`;
    }
  }

  showCheckoutModal(pkg) {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 style="font-size: 18px;">Confirm Credit Purchase</h3>
          <button type="button" class="modal-close-btn" id="close-checkout-modal">✕</button>
        </div>

        <div style="background: var(--bg-surface-2); border-radius: var(--radius-md); padding: var(--space-4); margin-bottom: var(--space-6); border: 1px solid var(--glass-border);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="color: var(--text-secondary);">Package:</span>
            <strong>+${pkg.credits} Credits</strong>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span style="color: var(--text-secondary);">Price:</span>
            <span class="mono" style="font-size: 18px; font-weight: 800; color: var(--accent-banana);">$${pkg.amount}.00</span>
          </div>
          <div style="font-size: 11px; color: var(--text-muted); border-top: 1px solid var(--glass-border); padding-top: 8px; margin-top: 8px;">
            Sandbox Mode: Click "Complete Purchase" to test atomic credit allocation and transaction recording.
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: var(--space-3);">
          <button type="button" class="btn btn-secondary" id="cancel-checkout-modal">Cancel</button>
          <button type="button" class="btn btn-banana" id="confirm-purchase-btn">Complete Purchase ($${pkg.amount})</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('#close-checkout-modal').onclick = close;
    modal.querySelector('#cancel-checkout-modal').onclick = close;

    modal.querySelector('#confirm-purchase-btn').onclick = async () => {
      try {
        const res = await API.purchaseCredits(pkg.id);
        store.setState({ creditBalance: res.newBalance });
        store.showToast(res.message, 'success');
        close();
        this.render();
      } catch (err) {
        store.showToast('Purchase failed', 'error');
      }
    };
  }
}

export default CreditsView;
