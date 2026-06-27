/* ===========================
   arch-diagram.js — CloudStrike
   Interactive AWS architecture diagram canvas
   =========================== */

class ArchDiagram {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.canvas = document.createElement('canvas');
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.animId = null;
    this.time = 0;
    this.activeNode = null;
    this.dataPackets = [];

    // Design tokens (mirroring CSS vars)
    this.colors = {
      bg:        '#060d1e',
      node:      '#0d1f3c',
      nodeBorder:'#1565c0',
      nodeGlow:  '#42a5f5',
      cyan:      '#00e5ff',
      blue:      '#1e88e5',
      text:      '#e8f0fe',
      muted:     '#546e8a',
      line:      'rgba(21,101,192,0.4)',
      packet:    '#00e5ff',
    };

    // AWS-style architecture nodes
    this.nodes = [
      { id: 'user',    label: 'Client',       icon: '👤', x: 0.12, y: 0.5,  type: 'client' },
      { id: 'cf',      label: 'CloudFront',   icon: '⚡', x: 0.30, y: 0.5,  type: 'aws' },
      { id: 'alb',     label: 'ALB',          icon: '⚖️', x: 0.50, y: 0.5,  type: 'aws' },
      { id: 'ec2a',    label: 'EC2 (A)',       icon: '🖥️', x: 0.68, y: 0.28, type: 'aws' },
      { id: 'ec2b',    label: 'EC2 (B)',       icon: '🖥️', x: 0.68, y: 0.72, type: 'aws' },
      { id: 'rds',     label: 'RDS Aurora',   icon: '🗄️', x: 0.87, y: 0.28, type: 'aws' },
      { id: 's3',      label: 'S3',           icon: '🪣', x: 0.87, y: 0.72, type: 'aws' },
    ];

    // Connections between nodes
    this.edges = [
      { from: 'user',  to: 'cf',   animated: true  },
      { from: 'cf',    to: 'alb',  animated: true  },
      { from: 'alb',   to: 'ec2a', animated: true  },
      { from: 'alb',   to: 'ec2b', animated: true  },
      { from: 'ec2a',  to: 'rds',  animated: false },
      { from: 'ec2b',  to: 'rds',  animated: false },
      { from: 'ec2a',  to: 's3',   animated: false },
      { from: 'ec2b',  to: 's3',   animated: false },
    ];

    this.init();
    this.bindEvents();
    this.spawnPackets();
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const dpr  = window.devicePixelRatio || 1;
    this.canvas.width  = rect.width  * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width  = rect.width  + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.scale(dpr, dpr);
    this.W = rect.width;
    this.H = rect.height;

    // Resolve node pixel positions
    this.nodes.forEach(n => {
      n.px = n.x * this.W;
      n.py = n.y * this.H;
    });
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => {
      this.ctx.setTransform(1,0,0,1,0,0);
      this.resize();
    });
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', e => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let found = null;
      this.nodes.forEach(n => {
        const dx = n.px - mx, dy = n.py - my;
        if (Math.sqrt(dx*dx + dy*dy) < 30) found = n.id;
      });
      this.activeNode = found;
      this.canvas.style.cursor = found ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.activeNode = null;
    });
  }

  getNode(id) {
    return this.nodes.find(n => n.id === id);
  }

  spawnPackets() {
    const animatedEdges = this.edges.filter(e => e.animated);
    // Spawn a data packet every 1.2s on each animated edge
    setInterval(() => {
      animatedEdges.forEach(edge => {
        const from = this.getNode(edge.from);
        const to   = this.getNode(edge.to);
        if (!from || !to) return;
        this.dataPackets.push({
          fx: from.px, fy: from.py,
          tx: to.px,   ty: to.py,
          t: 0, speed: 0.008 + Math.random() * 0.004,
        });
      });
    }, 1200);
  }

  drawGrid() {
    const { ctx, W, H, colors } = this;
    ctx.strokeStyle = 'rgba(21,101,192,0.05)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  drawEdge(edge) {
    const { ctx, colors, time } = this;
    const from = this.getNode(edge.from);
    const to   = this.getNode(edge.to);
    if (!from || !to) return;

    ctx.beginPath();
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1.5;
    ctx.setLineDash(edge.animated ? [] : [6, 6]);
    ctx.lineDashOffset = edge.animated ? 0 : -time * 0.03;
    ctx.moveTo(from.px, from.py);
    ctx.lineTo(to.px, to.py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrow head
    const angle  = Math.atan2(to.py - from.py, to.px - from.px);
    const arrowX = (from.px + to.px) / 2;
    const arrowY = (from.py + to.py) / 2;
    const aLen   = 7;
    ctx.beginPath();
    ctx.fillStyle = colors.nodeBorder;
    ctx.moveTo(arrowX, arrowY);
    ctx.lineTo(arrowX - aLen * Math.cos(angle - 0.4), arrowY - aLen * Math.sin(angle - 0.4));
    ctx.lineTo(arrowX - aLen * Math.cos(angle + 0.4), arrowY - aLen * Math.sin(angle + 0.4));
    ctx.closePath();
    ctx.fill();
  }

  drawNode(node) {
    const { ctx, colors, activeNode } = this;
    const isActive = activeNode === node.id;
    const r = 28;

    // Glow ring
    if (isActive) {
      const grad = ctx.createRadialGradient(node.px, node.py, r, node.px, node.py, r * 2.5);
      grad.addColorStop(0, 'rgba(0,229,255,0.25)');
      grad.addColorStop(1, 'rgba(0,229,255,0)');
      ctx.beginPath();
      ctx.arc(node.px, node.py, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Pulse ring animation
    const pulseR = r + 8 + 4 * Math.sin(this.time * 0.04 + node.px);
    ctx.beginPath();
    ctx.arc(node.px, node.py, pulseR, 0, Math.PI * 2);
    ctx.strokeStyle = isActive ? 'rgba(0,229,255,0.3)' : 'rgba(21,101,192,0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Node circle fill
    const bgGrad = ctx.createRadialGradient(node.px - 5, node.py - 5, 0, node.px, node.py, r);
    bgGrad.addColorStop(0, isActive ? '#112244' : '#0d1f3c');
    bgGrad.addColorStop(1, isActive ? '#0a1628' : '#060d1e');
    ctx.beginPath();
    ctx.arc(node.px, node.py, r, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Border
    ctx.beginPath();
    ctx.arc(node.px, node.py, r, 0, Math.PI * 2);
    ctx.strokeStyle = isActive ? colors.cyan : colors.nodeBorder;
    ctx.lineWidth = isActive ? 2 : 1.5;
    ctx.stroke();

    // Icon
    ctx.font = '16px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.icon, node.px, node.py - 2);

    // Label below
    ctx.font = `600 10px "Inter", sans-serif`;
    ctx.fillStyle = isActive ? colors.cyan : colors.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(node.label, node.px, node.py + r + 6);
  }

  drawPackets() {
    const { ctx, colors } = this;
    this.dataPackets = this.dataPackets.filter(p => p.t <= 1);

    this.dataPackets.forEach(p => {
      p.t += p.speed;
      const x = p.fx + (p.tx - p.fx) * p.t;
      const y = p.fy + (p.ty - p.fy) * p.t;
      const alpha = 1 - Math.pow((p.t - 0.5) / 0.5, 2);

      // Tail
      const tailLen = 0.08;
      const t0 = Math.max(0, p.t - tailLen);
      const tx0 = p.fx + (p.tx - p.fx) * t0;
      const ty0 = p.fy + (p.ty - p.fy) * t0;
      const grad = ctx.createLinearGradient(tx0, ty0, x, y);
      grad.addColorStop(0, 'rgba(0,229,255,0)');
      grad.addColorStop(1, `rgba(0,229,255,${alpha * 0.8})`);
      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Head dot
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,229,255,${alpha})`;
      ctx.fill();

      // Halo
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 6);
      halo.addColorStop(0, `rgba(0,229,255,${alpha * 0.4})`);
      halo.addColorStop(1, 'rgba(0,229,255,0)');
      ctx.fillStyle = halo;
      ctx.fill();
    });
  }

  drawLabels() {
    const { ctx, W, H } = this;
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(84,110,138,0.7)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('AWS Architecture • CloudStrike', 10, 10);
    ctx.textAlign = 'right';
    ctx.fillText('LIVE', W - 10, 10);

    // Live dot
    ctx.beginPath();
    ctx.arc(W - 22, 15, 4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(34,197,94,${0.6 + 0.4 * Math.sin(this.time * 0.05)})`;
    ctx.fill();
  }

  render() {
    const { ctx, W, H } = this;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = this.colors.bg;
    ctx.fillRect(0, 0, W, H);

    this.drawGrid();
    this.edges.forEach(e => this.drawEdge(e));
    this.drawPackets();
    this.nodes.forEach(n => this.drawNode(n));
    this.drawLabels();

    this.time++;
    this.animId = requestAnimationFrame(() => this.render());
  }

  start() {
    if (this.animId) return;
    this.render();
  }

  stop() {
    cancelAnimationFrame(this.animId);
    this.animId = null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Main architecture section diagram
  const diag = new ArchDiagram('arch-diagram');
  diag.start();

  // Hero mini diagram — reuse same class, targets the wrap div
  const heroWrap = document.getElementById('hero-arch-canvas-wrap');
  if (heroWrap) {
    // Replace the inner canvas with one managed by ArchDiagram
    heroWrap.innerHTML = '';
    const miniDiag = new ArchDiagram('hero-arch-canvas-wrap');
    miniDiag.start();
    window.__heroArchDiagram = miniDiag;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      diag.stop();
      window.__heroArchDiagram?.stop();
    } else {
      diag.start();
      window.__heroArchDiagram?.start();
    }
  });

  window.__archDiagram = diag;
});
