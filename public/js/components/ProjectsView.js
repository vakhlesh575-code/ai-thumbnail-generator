import store from '../store.js';
import API from '../api.js';

export class ProjectsView {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.activeProjectId = null;
  }

  async render() {
    if (!this.container) return;

    if (this.activeProjectId) {
      await this.renderProjectDetail(this.activeProjectId);
    } else {
      await this.renderProjectsList();
    }
  }

  async renderProjectsList() {
    this.container.innerHTML = `
      <div class="gallery-controls-bar">
        <div>
          <h2 class="view-title">Projects</h2>
          <p class="view-subtitle">Organize and group your thumbnail campaigns</p>
        </div>
        <button type="button" id="btn-new-project" class="btn btn-banana">
          <span>+ New Project</span>
        </button>
      </div>

      <div id="projects-grid-container" class="projects-grid">
        <div style="padding: 40px; text-align: center; color: var(--text-muted); grid-column: 1 / -1;">Loading projects...</div>
      </div>
    `;

    document.getElementById('btn-new-project')?.addEventListener('click', () => {
      this.showCreateProjectModal();
    });

    await this.loadProjects();
  }

  async loadProjects() {
    const grid = document.getElementById('projects-grid-container');
    if (!grid) return;

    try {
      const res = await API.getProjects();
      const projects = res.projects || [];

      if (projects.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; padding: 80px 20px; text-align: center; background: var(--bg-surface-1); border: 1px solid var(--glass-border); border-radius: var(--radius-xl);">
            <div style="font-size: 36px; margin-bottom: var(--space-2); color: var(--accent-banana);">📁</div>
            <h3 style="font-size: 20px; margin-bottom: var(--space-2);">No projects yet</h3>
            <p style="color: var(--text-secondary); max-width: 380px; margin: 0 auto var(--space-6);">Organize your thumbnails into client, channel, or video campaign folders.</p>
            <button type="button" id="empty-create-project-btn" class="btn btn-banana">Create Project</button>
          </div>
        `;
        document.getElementById('empty-create-project-btn')?.addEventListener('click', () => {
          this.showCreateProjectModal();
        });
        return;
      }

      grid.innerHTML = projects.map(proj => `
        <div class="project-card" data-id="${proj.id}">
          <div>
            <div class="project-cover-frame">
              ${proj.cover_image ? `<img src="${proj.cover_image}" alt="Cover" />` : `<span style="font-size: 24px; color: var(--text-muted);">📁</span>`}
            </div>
            <h4 style="font-size: 16px; margin-bottom: 4px;">${proj.name}</h4>
            <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">${proj.description || 'No description'}</p>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-top: var(--space-4); padding-top: var(--space-3); border-top: 1px solid var(--glass-border); font-size: 12px; color: var(--text-muted);">
            <span class="mono">${proj.thumbnail_count || 0} Thumbnails</span>
            <span>Open →</span>
          </div>
        </div>
      `).join('');

      grid.querySelectorAll('.project-card').forEach(card => {
        card.onclick = () => {
          const id = card.getAttribute('data-id');
          this.activeProjectId = id;
          this.render();
        };
      });
    } catch (err) {
      grid.innerHTML = `<div style="grid-column: 1 / -1; color: var(--accent-error);">Failed to load projects: ${err.message}</div>`;
    }
  }

  async renderProjectDetail(projectId) {
    this.container.innerHTML = `<div style="padding: 40px; text-align: center;">Loading project workspace...</div>`;

    try {
      const res = await API.getProject(projectId);
      const { project, thumbnails } = res;

      this.container.innerHTML = `
        <div class="gallery-controls-bar">
          <div>
            <button type="button" id="back-to-projects" class="btn btn-ghost btn-sm" style="margin-bottom: var(--space-2);">← All Projects</button>
            <h2 class="view-title">${project.name}</h2>
            <p class="view-subtitle">${project.description || 'Campaign Workspace'} • ${thumbnails.length} Thumbnails</p>
          </div>
          <div style="display: flex; gap: var(--space-2);">
            <button type="button" id="delete-project-btn" class="btn btn-ghost btn-sm" style="color: var(--accent-error);">Delete Project</button>
          </div>
        </div>

        <div class="thumbnails-grid" id="project-thumbnails-grid">
          ${thumbnails.length === 0 ? `
            <div style="grid-column: 1 / -1; padding: 60px 20px; text-align: center; background: var(--bg-surface-1); border-radius: var(--radius-lg); border: 1px solid var(--glass-border);">
              <p style="color: var(--text-secondary); margin-bottom: var(--space-4);">No thumbnails have been added to this project yet.</p>
              <button type="button" id="project-create-thumbnail-btn" class="btn btn-banana btn-sm">Create a Thumbnail for this Project</button>
            </div>
          ` : thumbnails.map(thumb => `
            <div class="thumbnail-card">
              <div class="thumbnail-card-media">
                <img src="${thumb.output_image}" alt="${thumb.prompt}" />
                <div class="thumbnail-card-overlay">
                  <button type="button" class="btn btn-primary btn-sm project-inspect-thumb" data-id="${thumb.id}">Inspect</button>
                  <button type="button" class="btn btn-ghost btn-sm project-remove-thumb" data-id="${thumb.id}" style="color: var(--accent-error);">Remove</button>
                </div>
              </div>
              <div class="thumbnail-card-body">
                <div class="thumbnail-prompt-text">${thumb.prompt}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      document.getElementById('back-to-projects')?.addEventListener('click', () => {
        this.activeProjectId = null;
        this.render();
      });

      document.getElementById('project-create-thumbnail-btn')?.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('navigate-view', { detail: 'studio' }));
      });

      document.getElementById('delete-project-btn')?.addEventListener('click', async () => {
        if (!confirm(`Delete project "${project.name}"? This won't delete the thumbnails themselves.`)) return;
        await API.deleteProject(projectId);
        store.showToast('Project deleted', 'info');
        this.activeProjectId = null;
        this.render();
      });

      this.container.querySelectorAll('.project-inspect-thumb').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-id');
          const thumb = thumbnails.find(t => t.id === id);
          if (thumb) window.dispatchEvent(new CustomEvent('open-result-viewer', { detail: thumb }));
        };
      });

      this.container.querySelectorAll('.project-remove-thumb').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-id');
          await API.removeThumbnailFromProject(projectId, id);
          store.showToast('Thumbnail removed from project', 'info');
          this.renderProjectDetail(projectId);
        };
      });
    } catch (err) {
      this.container.innerHTML = `<div style="color: var(--accent-error);">Failed to load project: ${err.message}</div>`;
    }
  }

  showCreateProjectModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 style="font-size: 18px;">Create New Project</h3>
          <button type="button" class="modal-close-btn" id="close-proj-modal">✕</button>
        </div>
        <form id="create-project-form">
          <div style="margin-bottom: var(--space-4);">
            <label class="form-label" style="display: block; margin-bottom: 6px;">Project Name</label>
            <input type="text" id="proj-name-input" placeholder="e.g. YouTube Tech Series 2026" required style="width: 100%;" />
          </div>
          <div style="margin-bottom: var(--space-6);">
            <label class="form-label" style="display: block; margin-bottom: 6px;">Description (Optional)</label>
            <input type="text" id="proj-desc-input" placeholder="e.g. Main channel weekly tech breakdowns" style="width: 100%;" />
          </div>
          <div style="display: flex; justify-content: flex-end; gap: var(--space-3);">
            <button type="button" class="btn btn-secondary" id="cancel-proj-modal">Cancel</button>
            <button type="submit" class="btn btn-banana">Create Project</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('#close-proj-modal').onclick = close;
    modal.querySelector('#cancel-proj-modal').onclick = close;

    modal.querySelector('#create-project-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = modal.querySelector('#proj-name-input').value.trim();
      const desc = modal.querySelector('#proj-desc-input').value.trim();
      if (!name) return;

      try {
        await API.createProject(name, desc);
        store.showToast('Project created successfully!', 'success');
        close();
        this.render();
      } catch (err) {
        store.showToast('Failed to create project', 'error');
      }
    };
  }
}

export default ProjectsView;
