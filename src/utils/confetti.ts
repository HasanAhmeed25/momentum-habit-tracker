/**
 * Lightweight, high-performance Canvas Confetti burst engine.
 * Pure native HTML5 Canvas implementation with physics, rotations, and custom colors.
 */

interface ConfettiOptions {
  particleCount?: number;
  spread?: number;
  origin?: { x?: number; y?: number };
  colors?: string[];
}

export function fireConfetti(options?: ConfettiOptions): void {
  if (typeof window === 'undefined') return;

  const count = options?.particleCount || 80;
  const spread = options?.spread || 70;
  const originX = options?.origin?.x !== undefined ? options.origin.x : 0.5;
  const originY = options?.origin?.y !== undefined ? options.origin.y : 0.6;
  const colors = options?.colors || ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];

  let canvas = document.getElementById('momentum-confetti-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'momentum-confetti-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '999999';
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = (canvas.width = window.innerWidth * window.devicePixelRatio);
  const height = (canvas.height = window.innerHeight * window.devicePixelRatio);

  const particles: {
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    angle: number;
    angularVelocity: number;
    color: string;
    alpha: number;
    decay: number;
  }[] = [];

  const startX = originX * width;
  const startY = originY * height;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI / 180) * (270 + (Math.random() * spread - spread / 2));
    const speed = (Math.random() * 18 + 12) * window.devicePixelRatio;

    particles.push({
      x: startX,
      y: startY,
      w: (Math.random() * 8 + 6) * window.devicePixelRatio,
      h: (Math.random() * 12 + 8) * window.devicePixelRatio,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: Math.random() * 360,
      angularVelocity: (Math.random() * 12 - 6) * (Math.PI / 180),
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012,
    });
  }

  let animationFrameId: number;

  function render() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, width, height);

    let activeCount = 0;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha <= 0) continue;

      activeCount++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.45 * window.devicePixelRatio; // gravity
      p.vx *= 0.98; // drag
      p.vy *= 0.98;
      p.angle += p.angularVelocity;
      p.alpha -= p.decay;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (activeCount > 0) {
      animationFrameId = requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, width, height);
      if (canvas && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    }
  }

  render();
}

export default fireConfetti;
