import store from './store.js';
import API from './api.js';
import { BrandInteractive } from './components/BrandInteractive.js';
import { PromptWorkspace } from './components/PromptWorkspace.js';
import { ResultViewer } from './components/ResultViewer.js';
import { GalleryView } from './components/GalleryView.js';
import { ProjectsView } from './components/ProjectsView.js';
import { CreditsView } from './components/CreditsView.js';
import { SettingsView } from './components/SettingsView.js';
import { AuthModal } from './components/AuthModal.js';

class App {
  constructor() {
    this.appRoot = document.getElementById('app-root');
    this.authModal = new AuthModal();
    this.resultViewer = new ResultViewer();
    this.brandInteractive = null;

    this.init();
  }

  async init() {
    // Custom Navigation Event Listener
    window.addEventListener('navigate-view', (e) => {
      this.navigate(e.detail);
    });

    // Check existing auth token
    const token = API.getToken();
    if (token) {
      try {
        const res = await API.getMe();
        store.setState({
          user: res.user,
          creditBalance: res.user.credits,
          currentView: 'studio'
        });
      } catch (e) {
        API.setToken(null);
        store.setState({ user: null, token: null, currentView: 'landing' });
      }
    }

    // Subscribe to store state changes
    store.subscribe((state) => {
      this.render();
    });

    this.render();
  }

  navigate(viewName) {
    const state = store.getState();
    if (!state.token && viewName !== 'landing') {
      store.setState({ authModalOpen: true, authModalMode: 'register' });
      return;
    }
    store.setState({ currentView: viewName });
  }

  render() {
    const state = store.getState();

    if (state.currentView === 'landing' || !state.token) {
      this.renderLandingPage();
    } else {
      this.renderDashboard();
    }
  }

  renderLandingPage() {
    this.appRoot.innerHTML = `
      <!-- Floating Pill Navbar (Inspired by References) -->
      <nav class="floating-navbar">
        <div class="nav-brand">
          <div class="brand-icon-pill">🍌</div>
          <span>BANANA PRO</span>
        </div>

        <ul class="nav-links">
          <li><a href="#hero" class="nav-link">Overview</a></li>
          <li><a href="#features" class="nav-link">Capabilities</a></li>
          <li><a href="#engine" class="nav-link">Nano Banana</a></li>
          <li><a href="#pricing" class="nav-link">Pricing</a></li>
        </ul>

        <div class="nav-actions">
          <button type="button" id="landing-login-btn" class="btn btn-ghost btn-sm">Sign In</button>
          <button type="button" id="landing-cta-btn" class="btn btn-banana btn-sm">Create Thumbnail</button>
        </div>
      </nav>

      <!-- Main Landing Container -->
      <div class="landing-container" id="hero">
        <!-- Editorial Split Hero Card (Inspired by Reference 1 & 2) -->
        <div class="hero-split-card">
          <div class="hero-content">
            <div>
              <div class="hero-tag-pill">
                <span class="hero-tag-dot"></span>
                <span>Nano Banana Generative Engine v1.0</span>
              </div>

              <h1 class="hero-title">
                Create thumbnails that <span>get attention.</span>
              </h1>

              <p class="hero-description">
                Elevate your visual storytelling with AI art direction. Generate high-impact, click-worthy YouTube and social thumbnails in 4K studio clarity in seconds.
              </p>

              <div class="hero-cta-group">
                <button type="button" id="hero-create-btn" class="btn btn-banana btn-lg">
                  <span>Start Creating</span>
                  <span style="font-weight: 800;">→</span>
                </button>
                <button type="button" id="hero-explore-btn" class="btn btn-secondary btn-lg">
                  See How It Works
                </button>
              </div>
            </div>

            <div class="hero-pills-bar">
              <span class="micro-pill">16:9 YouTube Ready</span>
              <span class="micro-pill">Cinematic 4K Lighting</span>
              <span class="micro-pill">Atomic Server Credits</span>
              <span class="micro-pill">Reference Image Guided</span>
            </div>
          </div>

          <!-- Interactive 3D Brand Monolith Visual -->
          <div class="hero-visual-side" id="hero-brand-canvas-container">
            <div class="brand-3d-canvas-wrap">
              <div class="monolith-glow"></div>
              <div class="brand-3d-interactive-monolith">
                <div class="monolith-banana-emblem">🍌</div>
                <div class="monolith-title">BANANA PRO</div>
                <div class="monolith-sub">Creative Engine</div>
                <div class="monolith-badge">Move Cursor to Interact</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Section: Features Grid -->
        <div class="section-header" id="features">
          <div class="hero-tag-pill" style="margin: 0 auto var(--space-4);">Studio Capabilities</div>
          <h2 class="section-title">Designed for creators who demand art direction.</h2>
          <p class="section-subtitle">No generic AI templates. Every thumbnail is custom synthesized with intentional composition, high-contrast focal points, and dramatic studio lighting.</p>
        </div>

        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon-box">⚡</div>
            <div>
              <h3 class="feature-title">Nano Banana AI Engine</h3>
              <p class="feature-desc">Deep generative pipeline trained for maximum visual punch, focal clarity, and optimal text overlay negative space.</p>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box">🎯</div>
            <div>
              <h3 class="feature-title">Multi-Format Aspect Ratios</h3>
              <p class="feature-desc">Instantly produce 16:9 YouTube banners, 9:16 vertical Reels & Shorts, and 1:1 square campaign visuals in one click.</p>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon-box">💎</div>
            <div>
              <h3 class="feature-title">Transparent Credit Economy</h3>
              <p class="feature-desc">Only pay for what you synthesize. 3 credits per generation with instant rollover and zero subscription lock-in.</p>
            </div>
          </div>
        </div>

        <!-- Section: Transparent Pricing -->
        <div class="section-header" id="pricing">
          <div class="hero-tag-pill" style="margin: 0 auto var(--space-4);">No Monthly Subscriptions</div>
          <h2 class="section-title">Simple credit pricing. Instant start.</h2>
          <p class="section-subtitle">Sign up and get 50 free credits instantly. Purchase additional credits on demand.</p>
        </div>

        <div class="credits-pricing-grid" style="max-width: 1000px; margin: 0 auto 60px;">
          <div class="pricing-tier-card">
            <div style="font-size: 16px; font-weight: 700;">Starter Pack</div>
            <div class="tier-price-val">$1</div>
            <div class="tier-credits-count">+10 Credits</div>
            <div class="tier-unit-cost">$0.10 / credit</div>
            <button type="button" class="btn btn-secondary landing-tier-btn" style="width: 100%;">Get Started</button>
          </div>

          <div class="pricing-tier-card featured">
            <div class="tier-badge">Most Popular</div>
            <div style="font-size: 16px; font-weight: 700;">Creator Pack</div>
            <div class="tier-price-val">$5</div>
            <div class="tier-credits-count">+50 Credits</div>
            <div class="tier-unit-cost">$0.10 / credit</div>
            <button type="button" class="btn btn-banana landing-tier-btn" style="width: 100%;">Get Started</button>
          </div>

          <div class="pricing-tier-card">
            <div style="font-size: 16px; font-weight: 700;">Pro Studio Pack</div>
            <div class="tier-price-val">$10</div>
            <div class="tier-credits-count">+100 Credits</div>
            <div class="tier-unit-cost">$0.10 / credit</div>
            <button type="button" class="btn btn-secondary landing-tier-btn" style="width: 100%;">Get Started</button>
          </div>

          <div class="pricing-tier-card">
            <div style="font-size: 16px; font-weight: 700;">Agency Pack</div>
            <div class="tier-price-val">$25</div>
            <div class="tier-credits-count">+250 Credits</div>
            <div class="tier-unit-cost">$0.10 / credit</div>
            <button type="button" class="btn btn-secondary landing-tier-btn" style="width: 100%;">Get Started</button>
          </div>
        </div>
      </div>
    `;

    this.bindLandingEvents();
  }

  bindLandingEvents() {
    // 3D Brand Inertia
    this.brandInteractive = new BrandInteractive('hero-brand-canvas-container');

    const openAuth = (mode = 'register') => {
      store.setState({ authModalOpen: true, authModalMode: mode });
    };

    document.getElementById('landing-login-btn')?.addEventListener('click', () => openAuth('login'));
    document.getElementById('landing-cta-btn')?.addEventListener('click', () => openAuth('register'));
    document.getElementById('hero-create-btn')?.addEventListener('click', () => openAuth('register'));
    document.getElementById('hero-explore-btn')?.addEventListener('click', () => {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.querySelectorAll('.landing-tier-btn').forEach(btn => {
      btn.addEventListener('click', () => openAuth('register'));
    });
  }

  renderDashboard() {
    const state = store.getState();
    const user = state.user || { name: 'Creator', email: '' };

    this.appRoot.innerHTML = `
      <div class="dashboard-layout">
        <!-- Sidebar Navigation -->
        <aside class="dashboard-sidebar">
          <div>
            <div class="sidebar-brand">
              <div class="brand-icon-pill">🍌</div>
              <span class="font-display" style="font-size: 16px; font-weight: 800; letter-spacing: -0.02em;">BANANA PRO</span>
            </div>

            <ul class="sidebar-menu">
              <li>
                <button type="button" class="sidebar-item-btn ${state.currentView === 'studio' ? 'active' : ''}" data-view="studio">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  <span>Create Thumbnail</span>
                </button>
              </li>
              <li>
                <button type="button" class="sidebar-item-btn ${state.currentView === 'gallery' ? 'active' : ''}" data-view="gallery">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  <span>My Thumbnails</span>
                </button>
              </li>
              <li>
                <button type="button" class="sidebar-item-btn ${state.currentView === 'projects' ? 'active' : ''}" data-view="projects">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                  <span>Projects</span>
                </button>
              </li>
              <li>
                <button type="button" class="sidebar-item-btn ${state.currentView === 'credits' ? 'active' : ''}" data-view="credits">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M16 10H9.5a2.5 2.5 0 0 0 0 5H15"/></svg>
                  <span>Credits & Billing</span>
                </button>
              </li>
              <li>
                <button type="button" class="sidebar-item-btn ${state.currentView === 'settings' ? 'active' : ''}" data-view="settings">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  <span>Settings</span>
                </button>
              </li>
            </ul>
          </div>

          <!-- Bottom Credit Pill & User -->
          <div class="sidebar-footer">
            <div class="credit-pill-card">
              <div class="credit-pill-info">
                <span class="credit-label">Credits</span>
                <span class="credit-val">${state.creditBalance}</span>
              </div>
              <button type="button" id="sidebar-buy-credits-btn" class="btn btn-banana btn-sm">+ Buy</button>
            </div>

            <div class="user-profile-bar">
              <div>
                <div class="user-meta-name">${user.name || 'Creator'}</div>
                <div class="user-meta-email">${user.email}</div>
              </div>
              <button type="button" id="sidebar-logout-btn" title="Log Out" style="color: var(--text-muted); padding: 4px;">✕</button>
            </div>
          </div>
        </aside>

        <!-- Main View Dynamic Mount -->
        <main class="dashboard-main" id="dashboard-main-view">
          <!-- Dynamic Content Rendered Here -->
        </main>

        <!-- Mobile Bottom Nav -->
        <div class="mobile-bottom-nav">
          <div class="mobile-nav-item ${state.currentView === 'studio' ? 'active' : ''}" data-view="studio">
            <span style="font-size: 18px;">⚡</span>
            <span>Create</span>
          </div>
          <div class="mobile-nav-item ${state.currentView === 'gallery' ? 'active' : ''}" data-view="gallery">
            <span style="font-size: 18px;">🖼</span>
            <span>Gallery</span>
          </div>
          <div class="mobile-nav-item ${state.currentView === 'projects' ? 'active' : ''}" data-view="projects">
            <span style="font-size: 18px;">📁</span>
            <span>Projects</span>
          </div>
          <div class="mobile-nav-item ${state.currentView === 'credits' ? 'active' : ''}" data-view="credits">
            <span style="font-size: 18px;">💎</span>
            <span>Credits (${state.creditBalance})</span>
          </div>
          <div class="mobile-nav-item ${state.currentView === 'settings' ? 'active' : ''}" data-view="settings">
            <span style="font-size: 18px;">⚙</span>
            <span>Settings</span>
          </div>
        </div>
      </div>
    `;

    this.bindDashboardEvents();
    this.renderCurrentView();
  }

  bindDashboardEvents() {
    document.querySelectorAll('.sidebar-item-btn, .mobile-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view');
        if (view) this.navigate(view);
      });
    });

    document.getElementById('sidebar-buy-credits-btn')?.addEventListener('click', () => {
      this.navigate('credits');
    });

    document.getElementById('sidebar-logout-btn')?.addEventListener('click', () => {
      API.setToken(null);
      store.setState({ user: null, token: null, currentView: 'landing' });
      store.showToast('Logged out successfully', 'info');
      window.location.reload();
    });
  }

  renderCurrentView() {
    const state = store.getState();
    const mainView = document.getElementById('dashboard-main-view');
    if (!mainView) return;

    mainView.innerHTML = `<div id="view-content-mount"></div>`;
    const mountId = 'view-content-mount';

    switch (state.currentView) {
      case 'studio':
        new PromptWorkspace(mountId).render();
        break;
      case 'gallery':
        new GalleryView(mountId).render();
        break;
      case 'projects':
        new ProjectsView(mountId).render();
        break;
      case 'credits':
        new CreditsView(mountId).render();
        break;
      case 'settings':
        new SettingsView(mountId).render();
        break;
      default:
        new PromptWorkspace(mountId).render();
    }
  }
}

// Bootstrap on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.bananaApp = new App();
});
