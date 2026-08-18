import store from '../store.js';
import API from '../api.js';

export class AuthModal {
  constructor() {
    this.modal = null;
    this.mode = 'register'; // 'register' or 'login'
    this.init();
  }

  init() {
    store.subscribe((state) => {
      if (state.authModalOpen && !this.modal) {
        this.mode = state.authModalMode || 'register';
        this.open();
      } else if (!state.authModalOpen && this.modal) {
        this.close();
      }
    });
  }

  open() {
    if (this.modal) return;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'auth-modal-overlay';

    modal.innerHTML = `
      <div class="modal-dialog" style="max-width: 440px;">
        <div class="modal-header">
          <div class="nav-brand">
            <div class="brand-icon-pill">🍌</div>
            <span>BANANA PRO</span>
          </div>
          <button type="button" class="modal-close-btn" id="close-auth-modal">✕</button>
        </div>

        <div style="text-align: center; margin-bottom: var(--space-6);">
          <h3 id="auth-modal-title" style="font-size: 22px; margin-bottom: 4px;">${this.mode === 'register' ? 'Create Your Account' : 'Welcome Back'}</h3>
          <p id="auth-modal-sub" style="font-size: 13px; color: var(--text-secondary);">
            ${this.mode === 'register' ? 'Join Banana Pro and receive 50 free starter generation credits.' : 'Sign in to access your thumbnails, projects, and credits.'}
          </p>
        </div>

        <form id="auth-form">
          <div id="name-field-wrap" style="margin-bottom: var(--space-4); display: ${this.mode === 'register' ? 'block' : 'none'};">
            <label class="form-label" style="display: block; margin-bottom: 6px;">Your Name</label>
            <input type="text" id="auth-name" placeholder="Creator Name" style="width: 100%;" />
          </div>

          <div style="margin-bottom: var(--space-4);">
            <label class="form-label" style="display: block; margin-bottom: 6px;">Email Address</label>
            <input type="email" id="auth-email" placeholder="you@example.com" required style="width: 100%;" />
          </div>

          <div style="margin-bottom: var(--space-6);">
            <label class="form-label" style="display: block; margin-bottom: 6px;">Password</label>
            <input type="password" id="auth-password" placeholder="At least 6 characters" required style="width: 100%;" />
          </div>

          <button type="submit" id="auth-submit-btn" class="btn btn-banana" style="width: 100%; padding: 13px; font-size: 15px;">
            ${this.mode === 'register' ? 'Create Account & Get 50 Credits' : 'Sign In'}
          </button>
        </form>

        <div style="text-align: center; margin-top: var(--space-6); font-size: 13px; color: var(--text-secondary);">
          <span id="auth-switch-text">${this.mode === 'register' ? 'Already have an account?' : "Don't have an account?"}</span>
          <button type="button" id="auth-switch-btn" style="color: var(--accent-banana); font-weight: 700; margin-left: 4px;">
            ${this.mode === 'register' ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modal = modal;

    // Events
    modal.querySelector('#close-auth-modal').onclick = () => this.close();
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.close();
    });

    const switchBtn = modal.querySelector('#auth-switch-btn');
    switchBtn.onclick = () => {
      this.mode = this.mode === 'register' ? 'login' : 'register';
      this.updateMode();
    };

    const form = modal.querySelector('#auth-form');
    form.onsubmit = (e) => this.handleSubmit(e);
  }

  updateMode() {
    if (!this.modal) return;
    const title = this.modal.querySelector('#auth-modal-title');
    const sub = this.modal.querySelector('#auth-modal-sub');
    const nameWrap = this.modal.querySelector('#name-field-wrap');
    const submitBtn = this.modal.querySelector('#auth-submit-btn');
    const switchText = this.modal.querySelector('#auth-switch-text');
    const switchBtn = this.modal.querySelector('#auth-switch-btn');

    if (this.mode === 'register') {
      title.textContent = 'Create Your Account';
      sub.textContent = 'Join Banana Pro and receive 50 free starter generation credits.';
      nameWrap.style.display = 'block';
      submitBtn.textContent = 'Create Account & Get 50 Credits';
      switchText.textContent = 'Already have an account?';
      switchBtn.textContent = 'Sign In';
    } else {
      title.textContent = 'Welcome Back';
      sub.textContent = 'Sign in to access your thumbnails, projects, and credits.';
      nameWrap.style.display = 'none';
      submitBtn.textContent = 'Sign In';
      switchText.textContent = "Don't have an account?";
      switchBtn.textContent = 'Create Account';
    }
  }

  async handleSubmit(e) {
    e.preventDefault();
    const email = this.modal.querySelector('#auth-email').value.trim();
    const password = this.modal.querySelector('#auth-password').value;
    const name = this.modal.querySelector('#auth-name')?.value.trim();

    if (!email || !password) {
      store.showToast('Please enter both email and password', 'error');
      return;
    }

    try {
      let response;
      if (this.mode === 'register') {
        response = await API.register(email, password, name);
        store.showToast('Welcome to Banana Pro! 50 Credits Added.', 'success');
      } else {
        response = await API.login(email, password);
        store.showToast('Welcome back!', 'success');
      }

      API.setToken(response.token);
      store.setState({
        token: response.token,
        user: response.user,
        creditBalance: response.user.credits,
        authModalOpen: false,
        currentView: 'studio'
      });

      this.close();
    } catch (err) {
      store.showToast(err.message || 'Authentication failed', 'error');
    }
  }

  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
    store.setState({ authModalOpen: false });
  }
}

export default AuthModal;
