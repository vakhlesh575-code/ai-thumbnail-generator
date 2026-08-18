/**
 * PromptBuilder
 * Reads and understands the FULL user description including characters,
 * props, environment, expressions, lighting, composition, and visual details.
 */
export class PromptBuilder {
  /**
   * Normalizes full user descriptions into a clean, comprehensive image prompt
   */
  static cleanDescription(prompt) {
    if (!prompt) return '';

    let text = prompt.trim();

    // 1. Clean markdown headers and bolding
    text = text.replace(/^#+\s+/gm, '');
    text = text.replace(/\*\*(.*?)\*\*/g, '$1');
    text = text.replace(/\*(.*?)\*/g, '$1');

    // 2. Normalize bullet points into commas / smooth clauses
    text = text.replace(/^\s*[\*\-\•]\s*/gm, ', ');
    text = text.replace(/\n+/g, ' ');

    // 3. Remove conversational prefixes while retaining all scene descriptions
    text = text.replace(/^(please\s+)?(create|make|generate|draw|design)\s+(a\s+)?(high[- ]impact|viral|clickable|cinematic|professional|cool|awesome)?\s*(youtube\s+thumbnail|thumbnail|picture|image|photo)\s*(for\s+a\s+video\s+titled:?|about:?|showing:?|titled:?|of:?)?\s*/i, '');
    
    // 4. Remove negative instruction phrases from positive prompt if listed at end
    text = text.replace(/No watermark.*$/i, '');
    text = text.replace(/No distorted faces.*$/i, '');
    text = text.replace(/The final image should look like.*$/i, '');

    // 5. Clean up duplicate spaces and punctuation
    text = text.replace(/\s+/g, ' ');
    text = text.replace(/,\s*,/g, ',');
    text = text.trim().replace(/^[,;\s]+|[,;\s]+$/g, '');

    return text || prompt.trim();
  }

  static build(options = {}) {
    const {
      prompt = '',
      style = 'Cinematic',
      aspectRatio = '16:9',
      advancedOptions = {},
      hasReferenceImage = false
    } = options;

    // Preserve the ENTIRE detailed description
    const fullSceneDescription = this.cleanDescription(prompt);

    // Style enhancements
    let styleDescriptor = 'cinematic lighting, ultra-high contrast, sharp focus, 8k UHD, masterpiece';
    if (style.toLowerCase() === 'gaming') {
      styleDescriptor = 'vibrant esports gaming aesthetic, glowing neon lights, hyper-detailed 3D render';
    } else if (style.toLowerCase() === 'tech') {
      styleDescriptor = 'sleek futuristic tech commercial aesthetic, glossy reflections, Apple / Cyberpunk studio lighting';
    } else if (style.toLowerCase() === 'luxury') {
      styleDescriptor = 'luxury commercial style, titanium and gold highlights, dramatic spotlight';
    } else if (style.toLowerCase() === 'vlog') {
      styleDescriptor = 'vibrant YouTuber thumbnail style, warm engaging lighting, high saturation';
    } else if (style.toLowerCase() === 'high energy') {
      styleDescriptor = 'extreme viral YouTube thumbnail, high saturation, dynamic glowing highlights';
    }

    // Combine full description with style cues
    const aiImagePrompt = `YouTube thumbnail: ${fullSceneDescription}, ${styleDescriptor}, highly detailed, centered composition, award winning YouTube art direction`;

    return {
      rawPrompt: prompt.trim(),
      cleanDescription: fullSceneDescription,
      aiImagePrompt,
      compiledPrompt: aiImagePrompt,
      style,
      aspectRatio,
      negativePrompt: advancedOptions.negativePrompt || 'blurry, low quality, distorted anatomy, ugly, noisy, watermark, bad facial features',
      technical: {
        aspectRatio,
        targetWidth: aspectRatio === '16:9' ? 1280 : aspectRatio === '1:1' ? 1080 : aspectRatio === '9:16' ? 720 : 1080,
        targetHeight: aspectRatio === '16:9' ? 720 : aspectRatio === '1:1' ? 1080 : aspectRatio === '9:16' ? 1280 : 1350
      }
    };
  }
}

export default PromptBuilder;
