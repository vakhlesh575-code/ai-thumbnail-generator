/**
 * Banana Pro — Interactive 3D Brand Monolith with Inertia & Specular Lighting
 */

export class BrandInteractive {
  constructor(elementId) {
    this.container = document.getElementById(elementId);
    if (!this.container) return;

    this.card = this.container.querySelector('.brand-3d-interactive-monolith');
    this.glow = this.container.querySelector('.monolith-glow');
    this.emblem = this.container.querySelector('.monolith-banana-emblem');

    this.targetRotateX = 0;
    this.targetRotateY = 0;
    this.currentRotateX = 0;
    this.currentRotateY = 0;
    this.targetGlowX = 0;
    this.targetGlowY = 0;
    this.currentGlowX = 0;
    this.currentGlowY = 0;

    this.isHovering = false;
    this.animFrameId = null;

    this.initEvents();
    this.loop();
  }

  initEvents() {
    window.addEventListener('mousemove', (e) => {
      if (!this.container) return;
      const rect = this.container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) / (window.innerWidth / 2);
      const deltaY = (e.clientY - centerY) / (window.innerHeight / 2);

      // Controlled tilt angles with max 18 degrees
      this.targetRotateY = Math.max(-18, Math.min(18, deltaX * 22));
      this.targetRotateX = Math.max(-18, Math.min(18, -deltaY * 22));

      // Specular glow shift
      this.targetGlowX = deltaX * 40;
      this.targetGlowY = deltaY * 40;
    });

    if (this.card) {
      this.card.addEventListener('mouseenter', () => { this.isHovering = true; });
      this.card.addEventListener('mouseleave', () => { this.isHovering = false; });
    }
  }

  loop() {
    // Smooth Linear Interpolation (Lerp) for realistic physical inertia
    const ease = 0.08;
    this.currentRotateX += (this.targetRotateX - this.currentRotateX) * ease;
    this.currentRotateY += (this.targetRotateY - this.currentRotateY) * ease;
    this.currentGlowX += (this.targetGlowX - this.currentGlowX) * ease;
    this.currentGlowY += (this.targetGlowY - this.currentGlowY) * ease;

    if (this.card) {
      const hoverScale = this.isHovering ? 1.04 : 1.0;
      this.card.style.transform = `perspective(1000px) rotateX(${this.currentRotateX}deg) rotateY(${this.currentRotateY}deg) scale3d(${hoverScale}, ${hoverScale}, ${hoverScale})`;
      
      // Dynamic lighting highlight across surface
      const lightX = 50 + (this.currentRotateY * 1.5);
      const lightY = 50 - (this.currentRotateX * 1.5);
      this.card.style.background = `radial-gradient(circle at ${lightX}% ${lightY}%, #282834 0%, #121216 70%)`;
      this.card.style.borderColor = `rgba(255, 255, 255, ${0.12 + Math.abs(this.currentRotateY) * 0.008})`;
    }

    if (this.emblem) {
      this.emblem.style.transform = `translateZ(40px) rotateX(${this.currentRotateX * 0.5}deg) rotateY(${this.currentRotateY * 0.5}deg)`;
    }

    if (this.glow) {
      this.glow.style.transform = `translate(${this.currentGlowX}px, ${this.currentGlowY}px)`;
    }

    this.animFrameId = requestAnimationFrame(() => this.loop());
  }

  destroy() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
  }
}

export default BrandInteractive;
