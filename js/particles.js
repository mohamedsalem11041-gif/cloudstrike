/* ===========================
   particles.js — CloudStrike
   Canvas particle system for hero background
   =========================== */

class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.connections = [];
    this.mouse = { x: null, y: null, radius: 150 };
    this.animId = null;
    this.config = {
      count: 80,
      maxDist: 130,
      speed: 0.35,
      dotRadius: 1.5,
      colors: ['#1565c0', '#1e88e5', '#42a5f5', '#00e5ff', '#64b5f6'],
      lineOpacityMax: 0.25,
      mouseAttract: true,
    };
    this.init();
    this.bindEvents();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width  = rect.width;
    this.canvas.height = rect.height;
  }

  createParticle() {
    const color = this.config.colors[Math.floor(Math.random() * this.config.colors.length)];
    return {
      x:  Math.random() * this.canvas.width,
      y:  Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * this.config.speed * 2,
      vy: (Math.random() - 0.5) * this.config.speed * 2,
      r:  this.config.dotRadius + Math.random() * 1,
      color,
      alpha: 0.4 + Math.random() * 0.6,
      pulseOffset: Math.random() * Math.PI * 2,
    };
  }

  init() {
    this.resize();
    this.particles = Array.from({ length: this.config.count }, () => this.createParticle());
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      // redistribute particles
      this.particles.forEach(p => {
        if (p.x > this.canvas.width)  p.x = Math.random() * this.canvas.width;
        if (p.y > this.canvas.height) p.y = Math.random() * this.canvas.height;
      });
    });

    this.canvas.parentElement.addEventListener('mousemove', e => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    this.canvas.parentElement.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  update(time) {
    this.particles.forEach(p => {
      // Mouse interaction
      if (this.config.mouseAttract && this.mouse.x !== null) {
        const dx = this.mouse.x - p.x;
        const dy = this.mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.mouse.radius) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p.vx += dx / dist * force * 0.03;
          p.vy += dy / dist * force * 0.03;
        }
      }

      // Speed cap
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > this.config.speed * 3) {
        p.vx = (p.vx / speed) * this.config.speed * 3;
        p.vy = (p.vy / speed) * this.config.speed * 3;
      }

      // Friction
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.x += p.vx;
      p.y += p.vy;

      // Bounce on edges
      if (p.x < 0) { p.x = 0; p.vx *= -1; }
      if (p.x > this.canvas.width)  { p.x = this.canvas.width;  p.vx *= -1; }
      if (p.y < 0) { p.y = 0; p.vy *= -1; }
      if (p.y > this.canvas.height) { p.y = this.canvas.height; p.vy *= -1; }

      // Pulse alpha
      p.currentAlpha = p.alpha * (0.7 + 0.3 * Math.sin(time * 0.001 + p.pulseOffset));
    });
  }

  draw(time) {
    const { ctx, particles, config } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < config.maxDist) {
          const opacity = (1 - dist / config.maxDist) * config.lineOpacityMax;
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, a.color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
          grad.addColorStop(1, b.color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.7;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.currentAlpha || p.alpha;
      ctx.fill();

      // Glow for some particles
      if (p.r > 2) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
        glow.addColorStop(0, p.color + '40');
        glow.addColorStop(1, p.color + '00');
        ctx.fillStyle = glow;
        ctx.globalAlpha = (p.currentAlpha || p.alpha) * 0.5;
        ctx.fill();
      }
    });

    ctx.globalAlpha = 1;
  }

  animate(time = 0) {
    this.update(time);
    this.draw(time);
    this.animId = requestAnimationFrame(t => this.animate(t));
  }

  start() {
    if (this.animId) return;
    this.animate();
  }

  stop() {
    cancelAnimationFrame(this.animId);
    this.animId = null;
  }

  destroy() {
    this.stop();
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

// Instantiate when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const ps = new ParticleSystem('particles-canvas');
  ps.start();

  // Pause when tab is hidden
  document.addEventListener('visibilitychange', () => {
    document.hidden ? ps.stop() : ps.start();
  });

  window.__particleSystem = ps;
});
