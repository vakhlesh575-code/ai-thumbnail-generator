import store from '../store.js';
import API from '../api.js';

export class ResultViewer {
  constructor() {
    this.modal = null;
    this.init();
  }

  init() {
    window.addEventListener('open-result-viewer', (e) => {
      this.open(e.detail);
    });
  }

  async open(thumbnail) {
    if (!thumbnail) return;

    this.close();

    // Fetch projects for assignment dropdown
    let projects = [];
    try {
      const res = await API.getProjects();
      projects = res.projects || [];
    } catch (e) {}

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'result-viewer-modal';

    const projectOptions = projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    modal.innerHTML = `
      <div class="modal-dialog" style="max-width: 800px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="micro-pill" style="color: var(--accent-banana); font-weight: 700;">NANO BANANA 4K</span>
            <span class="mono" style="font-size: 12px; color: var(--text-muted);">${thumbnail.resolution || '1280x720'} • ${thumbnail.aspect_ratio || '16:9'}</span>
          </div>
          <button type="button" class="modal-close-btn" id="close-result-modal">✕</button>
        </div>

        <div style="width: 100%; aspect-ratio: 16/9; background: #000; border-radius: var(--radius-lg); overflow: hidden; margin-bottom: var(--space-6); border: 1px solid var(--glass-border);">
          <img src="${thumbnail.output_image}" alt="Thumbnail Preview" style="width: 100%; height: 100%; object-fit: contain;" />
        </div>

        <!-- Prompt & Metadata Section -->
        <div style="background: var(--bg-surface-2); border-radius: var(--radius-md); padding: var(--space-4); margin-bottom: var(--space-6); border: 1px solid var(--glass-border);">
          <div style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; margin-bottom: 4px;">Prompt Description</div>
          <div style="font-size: 14px; font-weight: 600; line-height: 1.5; color: var(--text-primary);">${thumbnail.prompt}</div>
          
          <div style="display: flex; gap: var(--space-4); margin-top: var(--space-3); font-size: 12px; color: var(--text-secondary);" class="mono">
            <div>Style: <strong style="color: var(--text-primary);">${thumbnail.style}</strong></div>
            <div>Credits: <strong style="color: var(--accent-banana);">${thumbnail.credits_used || 3}</strong></div>
            <div>Created: <strong>${new Date(thumbnail.created_at || Date.now()).toLocaleDateString()}</strong></div>
          </div>
        </div>

        <!-- Action Controls -->
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--space-3);">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <button type="button" id="modal-download-png" class="btn btn-banana btn-sm">Download PNG</button>
            <button type="button" id="modal-download-jpg" class="btn btn-secondary btn-sm">Download JPG</button>
            <button type="button" id="modal-regenerate" class="btn btn-secondary btn-sm">Regenerate (3 Credits)</button>
          </div>

          <div style="display: flex; align-items: center; gap: var(--space-2);">
            ${projects.length > 0 ? `
              <select id="modal-assign-project" style="font-size: 12px; padding: 6px 12px;">
                <option value="">+ Add to Project...</option>
                ${projectOptions}
              </select>
            ` : ''}
            <button type="button" id="modal-delete" class="btn btn-ghost btn-sm" style="color: var(--accent-error);">Delete</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modal = modal;

    // Events
    modal.querySelector('#close-result-modal').onclick = () => this.close();
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.close();
    });

    modal.querySelector('#modal-download-png').onclick = () => {
      window.location.href = `/api/thumbnails/${thumbnail.id}/download?format=png`;
    };

    modal.querySelector('#modal-download-jpg').onclick = () => {
      window.location.href = `/api/thumbnails/${thumbnail.id}/download?format=jpg`;
    };

    modal.querySelector('#modal-regenerate').onclick = async () => {
      const state = store.getState();
      if (state.creditBalance < 3) {
        store.setState({ creditModalOpen: true });
        store.showToast('Insufficient credits to regenerate', 'error');
        return;
      }

      store.showToast('Regenerating thumbnail with Nano Banana...', 'info');
      this.close();
      try {
        const res = await API.regenerateThumbnail(thumbnail.id);
        store.setState({ creditBalance: res.credits.remaining, activeThumbnail: res.thumbnail });
        store.showToast('Regeneration complete!', 'success');
        this.open(res.thumbnail);
      } catch (err) {
        store.showToast(err.message || 'Regeneration failed', 'error');
      }
    };

    const projectSelect = modal.querySelector('#modal-assign-project');
    if (projectSelect) {
      projectSelect.onchange = async (e) => {
        const projId = e.target.value;
        if (!projId) return;
        try {
          await API.addThumbnailToProject(projId, thumbnail.id);
          store.showToast('Thumbnail added to project', 'success');
        } catch (err) {
          store.showToast('Failed to add to project', 'error');
        }
      };
    }

    modal.querySelector('#modal-delete').onclick = async () => {
      if (!confirm('Are you sure you want to delete this thumbnail?')) return;
      try {
        await API.deleteThumbnail(thumbnail.id);
        store.showToast('Thumbnail deleted', 'info');
        this.close();
        window.dispatchEvent(new CustomEvent('refresh-gallery'));
      } catch (err) {
        store.showToast('Failed to delete thumbnail', 'error');
      }
    };
  }

  close() {
    if (this.modal) {
      this.modal.remove();
      this.modal = null;
    }
  }
}

export default ResultViewer;
