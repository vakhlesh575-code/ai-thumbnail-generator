import store from '../store.js';
import API from '../api.js';

export class SettingsView {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  async render() {
    if (!this.container) return;

    const state = store.getState();
    const user = state.user || {};

    this.container.innerHTML = `
      <div style="max-width: 720px;">
        <h2 class="view-title">Account & AI Settings</h2>
        <p class="view-subtitle" style="margin-bottom: var(--space-8);">Manage your credentials, Nano Banana AI Provider, and profile</p>

        <!-- AI Engine Configuration Box -->
        <div style="background: #ffffff; border: 1px solid var(--glass-border); border-radius: var(--radius-lg); padding: var(--space-6); margin-bottom: var(--space-6); box-shadow: var(--shadow-sm);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4);">
            <div>
              <h3 style="font-size: 16px;">Nano Banana AI Provider Integration</h3>
              <p style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">Photorealistic AI Image & Thumbnail Generation Engine</p>
            </div>
            <span class="micro-pill" style="background: #e0f2fe; color: var(--accent-sky-dark); font-weight: 700; border-color: #bae6fd;">
              ✓ Active
            </span>
          </div>

          <form id="ai-config-form">
            <div style="margin-bottom: var(--space-4);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">Nano Banana API Key (Optional)</label>
              <input type="password" id="ai-apikey-input" placeholder="Enter your custom Nano Banana API key..." style="width: 100%;" />
              <span style="font-size: 11px; color: var(--text-muted); margin-top: 4px; display: block;">
                If left empty, the system automatically runs the high-speed photorealistic AI engine.
              </span>
            </div>

            <div style="margin-bottom: var(--space-6);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">Nano Banana API Endpoint</label>
              <input type="text" id="ai-endpoint-input" placeholder="https://api.nanobanana.ai/v1/generate" value="https://api.nanobanana.ai/v1/generate" style="width: 100%;" />
            </div>

            <button type="submit" class="btn btn-banana btn-sm">Save AI Settings</button>
          </form>
        </div>

        <!-- Profile Section -->
        <div style="background: #ffffff; border: 1px solid var(--glass-border); border-radius: var(--radius-lg); padding: var(--space-6); margin-bottom: var(--space-6); box-shadow: var(--shadow-sm);">
          <h3 style="font-size: 16px; margin-bottom: var(--space-4);">Profile Information</h3>
          <form id="profile-form">
            <div style="margin-bottom: var(--space-4);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">Email Address</label>
              <input type="email" value="${user.email || ''}" disabled style="width: 100%; opacity: 0.6; cursor: not-allowed;" />
            </div>
            <div style="margin-bottom: var(--space-6);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">Display Name</label>
              <input type="text" id="setting-name-input" value="${user.name || ''}" style="width: 100%;" required />
            </div>
            <button type="submit" class="btn btn-secondary btn-sm">Save Profile</button>
          </form>
        </div>

        <!-- Security Section -->
        <div style="background: #ffffff; border: 1px solid var(--glass-border); border-radius: var(--radius-lg); padding: var(--space-6); margin-bottom: var(--space-6); box-shadow: var(--shadow-sm);">
          <h3 style="font-size: 16px; margin-bottom: var(--space-4);">Security & Password</h3>
          <form id="password-form">
            <div style="margin-bottom: var(--space-4);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">Current Password</label>
              <input type="password" id="current-pass-input" placeholder="••••••••" required style="width: 100%;" />
            </div>
            <div style="margin-bottom: var(--space-6);">
              <label class="form-label" style="display: block; margin-bottom: 6px;">New Password (min 6 characters)</label>
              <input type="password" id="new-pass-input" placeholder="••••••••" required style="width: 100%;" />
            </div>
            <button type="submit" class="btn btn-secondary btn-sm">Update Password</button>
          </form>
        </div>

        <!-- Danger Zone -->
        <div style="background: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: var(--radius-lg); padding: var(--space-6);">
          <h3 style="font-size: 16px; color: var(--accent-error); margin-bottom: var(--space-2);">Session Management</h3>
          <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: var(--space-4);">Sign out from your current device session.</p>
          <button type="button" id="settings-logout-btn" class="btn btn-ghost btn-sm" style="color: var(--accent-error); border: 1px solid rgba(239, 68, 68, 0.3);">
            Log Out of Banana Pro
          </button>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const aiForm = document.getElementById('ai-config-form');
    const profileForm = document.getElementById('profile-form');
    const passwordForm = document.getElementById('password-form');
    const logoutBtn = document.getElementById('settings-logout-btn');

    if (aiForm) {
      aiForm.onsubmit = async (e) => {
        e.preventDefault();
        const apiKey = document.getElementById('ai-apikey-input').value;
        const apiEndpoint = document.getElementById('ai-endpoint-input').value;
        try {
          const res = await API.request('/auth/ai-config', {
            method: 'POST',
            body: JSON.stringify({ apiKey, apiEndpoint })
          });
          store.showToast(res.message, 'success');
        } catch (err) {
          store.showToast('Failed to save AI configuration', 'error');
        }
      };
    }

    if (profileForm) {
      profileForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('setting-name-input').value.trim();
        try {
          const res = await API.updateProfile(name);
          store.setState({ user: res.user });
          store.showToast('Profile updated', 'success');
        } catch (err) {
          store.showToast('Failed to update profile', 'error');
        }
      };
    }

    if (passwordForm) {
      passwordForm.onsubmit = async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('current-pass-input').value;
        const newPassword = document.getElementById('new-pass-input').value;
        try {
          await API.changePassword(currentPassword, newPassword);
          store.showToast('Password changed successfully', 'success');
          passwordForm.reset();
        } catch (err) {
          store.showToast(err.message || 'Password update failed', 'error');
        }
      };
    }

    if (logoutBtn) {
      logoutBtn.onclick = () => {
        API.setToken(null);
        store.setState({ user: null, token: null, currentView: 'landing' });
        store.showToast('Logged out', 'info');
        window.location.reload();
      };
    }
  }
}

export default SettingsView;
