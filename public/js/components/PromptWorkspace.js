import store from '../store.js';
import API from '../api.js';

export class PromptWorkspace {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.selectedStyle = 'Cinematic';
    this.selectedAspectRatio = '16:9';
    this.referenceFile = null;
    this.advancedOpen = false;
  }

  render() {
    if (!this.container) return;

    const state = store.getState();
    const cost = state.creditCost || 3;

    this.container.innerHTML = `
      <div class="creator-studio-grid">
        <!-- Left: Generation Config Form -->
        <div class="studio-form-card">
          <div class="input-label-row">
            <label class="form-label" for="prompt-input">Thumbnail Prompt</label>
            <span class="mono" style="font-size: 11px; color: var(--text-muted);">Required</span>
          </div>
          <textarea 
            id="prompt-input" 
            class="prompt-textarea" 
            placeholder="Describe your thumbnail vision in high detail... (e.g. 'Cinematic YouTube thumbnail of a futuristic hacker workspace with vibrant blue and amber neon accents, bold dramatic perspective, 4K clarity')"
          ></textarea>

          <!-- Reference Image Upload Box -->
          <div class="input-label-row">
            <label class="form-label">Reference Image (Optional)</label>
            <span class="mono" style="font-size: 11px; color: var(--text-muted);">PNG, JPG, WEBP (Max 10MB)</span>
          </div>
          <div id="dropzone-box" class="dropzone-box">
            <input type="file" id="ref-image-input" accept="image/png,image/jpeg,image/jpg,image/webp" style="display: none;" />
            <div id="dropzone-default" class="dropzone-content">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">Drag & drop or <span style="color: var(--accent-banana);">Browse File</span></div>
              <div style="font-size: 11px; color: var(--text-muted);">Include a character, product, or sketch reference</div>
            </div>
            <div id="dropzone-preview" class="dropzone-preview-wrap" style="display: none;">
              <img id="ref-preview-img" class="dropzone-preview-img" src="" alt="Reference Preview" />
              <div style="flex: 1;">
                <div id="ref-filename" style="font-size: 13px; font-weight: 600;"></div>
                <button type="button" id="remove-ref-btn" class="btn btn-ghost btn-sm" style="color: var(--accent-error); padding: 2px 8px; font-size: 11px;">Remove Image</button>
              </div>
            </div>
          </div>

          <!-- Aspect Ratio Toggle Pills -->
          <div class="input-label-row">
            <label class="form-label">Aspect Ratio</label>
          </div>
          <div class="segmented-pill-group">
            <button type="button" class="pill-option-btn active" data-ratio="16:9">16:9 (YouTube)</button>
            <button type="button" class="pill-option-btn" data-ratio="1:1">1:1 (Square)</button>
            <button type="button" class="pill-option-btn" data-ratio="9:16">9:16 (Shorts/Reels)</button>
            <button type="button" class="pill-option-btn" data-ratio="4:5">4:5 (Portrait)</button>
          </div>

          <!-- Visual Style Selector -->
          <div class="input-label-row">
            <label class="form-label">Art Direction & Style</label>
          </div>
          <div class="style-chips-grid">
            <button type="button" class="style-chip-btn active" data-style="Cinematic">Cinematic</button>
            <button type="button" class="style-chip-btn" data-style="Gaming">Gaming</button>
            <button type="button" class="style-chip-btn" data-style="Tech">Tech</button>
            <button type="button" class="style-chip-btn" data-style="Minimal">Minimal</button>
            <button type="button" class="style-chip-btn" data-style="Luxury">Luxury</button>
            <button type="button" class="style-chip-btn" data-style="News">News</button>
            <button type="button" class="style-chip-btn" data-style="Educational">Educational</button>
            <button type="button" class="style-chip-btn" data-style="Vlog">Vlog</button>
            <button type="button" class="style-chip-btn" data-style="High Energy">High Energy</button>
          </div>

          <!-- Advanced Options Accordion -->
          <div class="advanced-drawer">
            <button type="button" id="advanced-toggle" class="advanced-toggle-btn">
              <span>Advanced Composition & Lighting</span>
              <span id="advanced-arrow" style="font-size: 10px;">▼</span>
            </button>
            <div id="advanced-content" class="advanced-content-body" style="display: none;">
              <div>
                <label class="form-label" style="font-size: 11px;">Lighting Direction</label>
                <input type="text" id="opt-lighting" placeholder="e.g. Dramatic Rim Light, High-contrast studio flash, Volumetric rays" style="width: 100%; margin-top: 4px;" />
              </div>
              <div>
                <label class="form-label" style="font-size: 11px;">Composition Layout</label>
                <input type="text" id="opt-composition" placeholder="e.g. Extreme close-up face right, rule of thirds, Dutch angle" style="width: 100%; margin-top: 4px;" />
              </div>
              <div>
                <label class="form-label" style="font-size: 11px;">Text Placement Optimization</label>
                <input type="text" id="opt-text-placement" placeholder="e.g. Clean negative space on top-left for large typography" style="width: 100%; margin-top: 4px;" />
              </div>
              <div>
                <label class="form-label" style="font-size: 11px;">Negative Instructions</label>
                <input type="text" id="opt-negative" placeholder="e.g. blurry, cluttered background, cartoonish, low contrast" style="width: 100%; margin-top: 4px;" />
              </div>
            </div>
          </div>

          <!-- Bottom Action Bar -->
          <div class="generate-action-bar">
            <div class="generate-cost-pill">
              <span>⚡ Cost:</span>
              <strong id="live-cost-badge">${cost} Credits</strong>
            </div>

            <button type="button" id="btn-generate-thumbnail" class="btn btn-banana btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>Generate Thumbnail</span>
            </button>
          </div>
        </div>

        <!-- Right: Studio Live Preview Panel -->
        <div class="studio-preview-card">
          <div class="input-label-row">
            <label class="form-label">Live Workspace Preview</label>
            <span id="preview-status-tag" class="micro-pill">Ready</span>
          </div>

          <div class="thumbnail-preview-frame" id="live-preview-frame">
            <div id="preview-empty" class="preview-empty-state">
              <div style="font-size: 32px; opacity: 0.5;">✦</div>
              <div style="font-weight: 600; color: var(--text-primary); font-size: 14px;">Your Thumbnail Will Render Here</div>
              <div style="font-size: 12px; max-width: 240px;">Configure your prompt and click Generate to start the Nano Banana engine.</div>
            </div>

            <!-- Dynamic Generation Overlay -->
            <div id="generation-overlay" class="generation-loading-overlay" style="display: none;">
              <div class="pulsing-banana-core">✦</div>
              <div class="generation-status-text" id="gen-status-main">Creating your thumbnail</div>
              <div class="generation-substatus" id="gen-status-sub">Connecting to Nano Banana AI Provider...</div>
              <div class="generation-progress-bar">
                <div class="generation-progress-fill" id="gen-progress-bar" style="width: 15%;"></div>
              </div>
            </div>

            <img id="preview-result-img" src="" alt="Generated Preview" style="display: none;" />
          </div>

          <!-- Quick Preview Actions -->
          <div id="preview-action-row" style="display: none; margin-top: var(--space-4); display: flex; gap: var(--space-2); flex-wrap: wrap;">
            <button type="button" id="btn-quick-download" class="btn btn-primary btn-sm" style="flex: 1;">Download High-Res</button>
            <button type="button" id="btn-open-result-modal" class="btn btn-secondary btn-sm">Inspect</button>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const promptInput = document.getElementById('prompt-input');
    const dropzoneBox = document.getElementById('dropzone-box');
    const fileInput = document.getElementById('ref-image-input');
    const dropzoneDefault = document.getElementById('dropzone-default');
    const dropzonePreview = document.getElementById('dropzone-preview');
    const refPreviewImg = document.getElementById('ref-preview-img');
    const refFilename = document.getElementById('ref-filename');
    const removeRefBtn = document.getElementById('remove-ref-btn');
    const btnGenerate = document.getElementById('btn-generate-thumbnail');
    const advancedToggle = document.getElementById('advanced-toggle');
    const advancedContent = document.getElementById('advanced-content');
    const advancedArrow = document.getElementById('advanced-arrow');

    // Ratio selectors
    this.container.querySelectorAll('.pill-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.container.querySelectorAll('.pill-option-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedAspectRatio = btn.getAttribute('data-ratio');
      });
    });

    // Style chips
    this.container.querySelectorAll('.style-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.container.querySelectorAll('.style-chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedStyle = btn.getAttribute('data-style');
      });
    });

    // Advanced Drawer Toggle
    if (advancedToggle) {
      advancedToggle.addEventListener('click', () => {
        this.advancedOpen = !this.advancedOpen;
        advancedContent.style.display = this.advancedOpen ? 'flex' : 'none';
        advancedArrow.textContent = this.advancedOpen ? '▲' : '▼';
      });
    }

    // Dropzone File Upload
    if (dropzoneBox && fileInput) {
      dropzoneBox.addEventListener('click', (e) => {
        if (e.target !== removeRefBtn) {
          fileInput.click();
        }
      });

      dropzoneBox.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzoneBox.classList.add('dragover');
      });

      dropzoneBox.addEventListener('dragleave', () => {
        dropzoneBox.classList.remove('dragover');
      });

      dropzoneBox.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzoneBox.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          this.handleFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.handleFile(e.target.files[0]);
        }
      });

      if (removeRefBtn) {
        removeRefBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.referenceFile = null;
          fileInput.value = '';
          dropzoneDefault.style.display = 'flex';
          dropzonePreview.style.display = 'none';
          refPreviewImg.src = '';
        });
      }
    }

    // Generate Click Handler
    if (btnGenerate) {
      btnGenerate.addEventListener('click', () => this.handleGenerate());
    }
  }

  handleFile(file) {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      store.showToast('Please upload a valid PNG, JPG, or WEBP image', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      store.showToast('Image file size exceeds 10MB limit', 'error');
      return;
    }

    this.referenceFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dropzoneDefault = document.getElementById('dropzone-default');
      const dropzonePreview = document.getElementById('dropzone-preview');
      const refPreviewImg = document.getElementById('ref-preview-img');
      const refFilename = document.getElementById('ref-filename');

      if (dropzoneDefault && dropzonePreview && refPreviewImg && refFilename) {
        dropzoneDefault.style.display = 'none';
        dropzonePreview.style.display = 'flex';
        refPreviewImg.src = e.target.result;
        refFilename.textContent = file.name;
      }
    };
    reader.readAsDataURL(file);
  }

  async handleGenerate() {
    const promptInput = document.getElementById('prompt-input');
    const prompt = promptInput ? promptInput.value.trim() : '';

    if (!prompt) {
      store.showToast('Please enter a description for your thumbnail', 'error');
      if (promptInput) promptInput.focus();
      return;
    }

    const state = store.getState();
    if (!state.token) {
      store.setState({ authModalOpen: true, authModalMode: 'register' });
      return;
    }

    if (state.creditBalance < (state.creditCost || 3)) {
      store.setState({ creditModalOpen: true });
      store.showToast('Insufficient credits. Top up to generate thumbnails.', 'error');
      return;
    }

    // Start Generation Flow with dynamic progress stages
    this.startGenerationAnimation();

    const formData = new FormData();
    formData.append('prompt', prompt);
    formData.append('aspectRatio', this.selectedAspectRatio);
    formData.append('style', this.selectedStyle);

    if (this.referenceFile) {
      formData.append('referenceImage', this.referenceFile);
    }

    const optLighting = document.getElementById('opt-lighting')?.value;
    const optComposition = document.getElementById('opt-composition')?.value;
    const optTextPlacement = document.getElementById('opt-text-placement')?.value;
    const optNegative = document.getElementById('opt-negative')?.value;

    if (optLighting) formData.append('lighting', optLighting);
    if (optComposition) formData.append('composition', optComposition);
    if (optTextPlacement) formData.append('textPlacement', optTextPlacement);
    if (optNegative) formData.append('negativePrompt', optNegative);

    try {
      const response = await API.generateThumbnail(formData);
      
      // Complete progress animation
      this.updateProgress(100, 'Thumbnail Ready!', 'Finalizing high-res render');

      setTimeout(() => {
        this.stopGenerationAnimation();

        // Update state with new thumbnail & updated credits
        store.setState({
          activeThumbnail: response.thumbnail,
          creditBalance: response.credits.remaining
        });

        // Display in live frame
        const previewEmpty = document.getElementById('preview-empty');
        const previewResultImg = document.getElementById('preview-result-img');
        const previewActionRow = document.getElementById('preview-action-row');
        const previewStatusTag = document.getElementById('preview-status-tag');
        const btnQuickDownload = document.getElementById('btn-quick-download');
        const btnOpenResultModal = document.getElementById('btn-open-result-modal');

        if (previewEmpty) previewEmpty.style.display = 'none';
        if (previewResultImg) {
          previewResultImg.src = response.thumbnail.output_image;
          previewResultImg.style.display = 'block';
        }
        if (previewActionRow) previewActionRow.style.display = 'flex';
        if (previewStatusTag) {
          previewStatusTag.textContent = 'Generated';
          previewStatusTag.style.color = 'var(--accent-banana)';
        }

        if (btnQuickDownload) {
          btnQuickDownload.onclick = () => {
            window.location.href = `/api/thumbnails/${response.thumbnail.id}/download?format=png`;
          };
        }
        if (btnOpenResultModal) {
          btnOpenResultModal.onclick = () => {
            window.dispatchEvent(new CustomEvent('open-result-viewer', { detail: response.thumbnail }));
          };
        }

        store.showToast('Thumbnail created successfully!', 'success');
      }, 600);
    } catch (err) {
      this.stopGenerationAnimation();
      if (err.code === 'INSUFFICIENT_CREDITS') {
        store.setState({ creditModalOpen: true });
        store.showToast('Not enough credits. Top up your account.', 'error');
      } else {
        store.showToast(err.message || 'Generation failed. Credits refunded.', 'error');
      }
    }
  }

  startGenerationAnimation() {
    const overlay = document.getElementById('generation-overlay');
    if (overlay) overlay.style.display = 'flex';

    this.progressInterval = setInterval(() => {
      const stages = [
        { pct: 25, title: 'Analyzing Prompt & Style', sub: 'Compiling visual direction with Nano Banana...' },
        { pct: 55, title: 'Structuring Composition', sub: 'Synthesizing layout, lighting and focal elements...' },
        { pct: 85, title: 'Rendering 4K Details', sub: 'Refining crisp contrast and typography clarity...' }
      ];
      const randomStage = stages[Math.floor(Math.random() * stages.length)];
      this.updateProgress(randomStage.pct, randomStage.title, randomStage.sub);
    }, 900);
  }

  updateProgress(pct, mainText, subText) {
    const bar = document.getElementById('gen-progress-bar');
    const main = document.getElementById('gen-status-main');
    const sub = document.getElementById('gen-status-sub');
    if (bar) bar.style.width = `${pct}%`;
    if (main && mainText) main.textContent = mainText;
    if (sub && subText) sub.textContent = subText;
  }

  stopGenerationAnimation() {
    if (this.progressInterval) clearInterval(this.progressInterval);
    const overlay = document.getElementById('generation-overlay');
    if (overlay) overlay.style.display = 'none';
  }
}

export default PromptWorkspace;
