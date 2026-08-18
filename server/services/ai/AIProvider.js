/**
 * Base AI Provider Abstract Interface
 * Any generative AI service (Nano Banana, custom models) implements this contract.
 */
export class AIProvider {
  constructor(config = {}) {
    this.config = config;
    this.name = 'base_provider';
  }

  /**
   * Generate thumbnail from prompt and configuration
   * @param {Object} params
   * @param {string} params.prompt - Main user prompt
   * @param {string} [params.negativePrompt] - Unwanted elements
   * @param {string} [params.referenceImagePath] - Uploaded reference image
   * @param {string} [params.aspectRatio='16:9'] - Aspect ratio
   * @param {string} [params.style='Cinematic'] - Thumbnail visual style
   * @param {number} [params.variations=1] - Number of variations
   * @param {Object} [params.advancedOptions={}] - Lighting, composition, text placement
   * @returns {Promise<{ imageUrl: string, metadata: Object }>}
   */
  async generateThumbnail(params) {
    throw new Error('generateThumbnail must be implemented by AIProvider subclass');
  }

  /**
   * Create variation based on existing thumbnail
   * @param {Object} params
   * @param {string} params.sourceImageUrl
   * @param {string} params.prompt
   * @returns {Promise<{ imageUrl: string, metadata: Object }>}
   */
  async createVariation(params) {
    throw new Error('createVariation must be implemented by AIProvider subclass');
  }
}

export default AIProvider;
