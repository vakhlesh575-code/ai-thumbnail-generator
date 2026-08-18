/**
 * Banana Pro — Reactive State Store
 */

export class Store {
  constructor() {
    this.state = {
      user: null,
      token: localStorage.getItem('banana_token') || null,
      currentView: 'landing', // 'landing', 'studio', 'gallery', 'projects', 'credits', 'settings'
      activeThumbnail: null,
      projects: [],
      activeProject: null,
      thumbnails: [],
      creditBalance: 0,
      creditCost: 3,
      isGenerating: false,
      authModalOpen: false,
      authModalMode: 'login', // 'login' or 'register'
      creditModalOpen: false
    };

    this.listeners = new Set();
  }

  getState() {
    return this.state;
  }

  setState(partialState) {
    this.state = { ...this.state, ...partialState };
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.state);
      } catch (err) {
        console.error('Store listener error:', err);
      }
    }
  }

  // Toast Notification Dispatcher
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '✦';
    if (type === 'success') icon = '✓';
    if (type === 'error') icon = '✕';

    toast.innerHTML = `
      <span style="font-weight: 800; color: ${type === 'success' ? 'var(--accent-success)' : type === 'error' ? 'var(--accent-error)' : 'var(--accent-banana)'};">${icon}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
}

export const store = new Store();
export default store;
