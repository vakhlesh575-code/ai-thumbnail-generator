import store from '../store.js';
import API from '../api.js';

export class GalleryView {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.searchQuery = '';
    this.selectedStyle = 'All';
  }

  async render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="gallery-controls-bar">
        <div>
          <h2 class="view-title">My Thumbnails</h2>
          <p class="view-subtitle">Access and manage all generated thumbnails</p>
        </div>

        <div style="display: flex; gap: var(--space-3); align-items: center; flex-wrap: wrap;">
          <input type="text" id="gallery-search" class="gallery-search-input" placeholder="Search prompts..." value="${this.searchQuery}" />
          <select id="gallery-style-filter" style="font-size: 13px;">
            <option value="All">All Styles</option>
            <option value="Cinematic">Cinematic</option>
            <option value="Gaming">Gaming</option>
            <option value="Tech">Tech</option>
            <option value="Minimal">Minimal</option>
            <option value="Luxury">Luxury</option>
            <option value="News">News</option>
            <option value="Educational">Educational</option>
            <option value="Vlog">Vlog</option>
            <option value="High Energy">High Energy</option>
          </select>
        </div>
      </div>

      <div id="thumbnails-grid-container" class="thumbnails-grid">
        <div style="padding: 40px; text-align: center; color: var(--text-muted); grid-column: 1 / -1;">Loading your library...</div>
      </div>
    `;

    this.bindControls();
    await this.loadThumbnails();
  }

  bindControls() {
    const searchInput = document.getElementById('gallery-search');
    const styleFilter = document.getElementById('gallery-style-filter');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.loadThumbnails();
      });
    }

    if (styleFilter) {
      styleFilter.value = this.selectedStyle;
      styleFilter.addEventListener('change', (e) => {
        this.selectedStyle = e.target.value;
        this.loadThumbnails();
      });
    }

    window.addEventListener('refresh-gallery', () => {
      this.loadThumbnails();
    });
  }

  async loadThumbnails() {
    const grid = document.getElementById('thumbnails-grid-container');
    if (!grid) return;

    try {
      const params = {};
      if (this.searchQuery) params.search = this.searchQuery;
      if (this.selectedStyle && this.selectedStyle !== 'All') params.style = this.selectedStyle;

      const res = await API.getThumbnails(params);
      const thumbnails = res.thumbnails || [];

      if (thumbnails.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; padding: 80px 20px; text-align: center; background: var(--bg-surface-1); border: 1px solid var(--glass-border); border-radius: var(--radius-xl);">
            <div style="font-size: 36px; margin-bottom: var(--space-2); color: var(--accent-banana);">✦</div>
            <h3 style="font-size: 20px; margin-bottom: var(--space-2);">Your thumbnail library is empty.</h3>
            <p style="color: var(--text-secondary); max-width: 380px; margin: 0 auto var(--space-6);">Create your first high-impact thumbnail using the Nano Banana creative engine.</p>
            <button type="button" id="empty-state-create-btn" class="btn btn-banana">Create Thumbnail</button>
          </div>
        `;

        const emptyBtn = grid.querySelector('#empty-state-create-btn');
        if (emptyBtn) {
          emptyBtn.onclick = () => {
            window.dispatchEvent(new CustomEvent('navigate-view', { detail: 'studio' }));
          };
        }
        return;
      }

      grid.innerHTML = thumbnails.map(thumb => `
        <div class="thumbnail-card" data-id="${thumb.id}">
          <div class="thumbnail-card-media">
            <img src="${thumb.output_image}" alt="${thumb.prompt}" loading="lazy" />
            <div class="thumbnail-card-overlay">
              <button type="button" class="btn btn-primary btn-sm card-inspect-btn" data-id="${thumb.id}">Inspect</button>
              <button type="button" class="btn btn-secondary btn-sm card-download-btn" data-id="${thumb.id}">Download</button>
            </div>
          </div>
          <div class="thumbnail-card-body">
            <div class="thumbnail-prompt-text">${thumb.prompt}</div>
            <div class="thumbnail-meta-row">
              <span>${thumb.style} • ${thumb.aspect_ratio}</span>
              <span>${new Date(thumb.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      `).join('');

      // Attach Card Actions
      grid.querySelectorAll('.card-inspect-btn').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-id');
          const thumb = thumbnails.find(t => t.id === id);
          if (thumb) {
            window.dispatchEvent(new CustomEvent('open-result-viewer', { detail: thumb }));
          }
        };
      });

      grid.querySelectorAll('.card-download-btn').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-id');
          window.location.href = `/api/thumbnails/${id}/download?format=png`;
        };
      });
    } catch (err) {
      grid.innerHTML = `<div style="grid-column: 1 / -1; color: var(--accent-error); text-align: center;">Failed to load thumbnails: ${err.message}</div>`;
    }
  }
}

export default GalleryView;
