import { useEffect, useRef } from 'react';

interface FloatingParticlesProps {
  mode: 'petals' | 'stars' | 'warm-dust';
  burstKey?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  alphaSpeed: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  kind: 'petal' | 'glow' | 'star' | 'confetti';
  life?: number;
  maxLife?: number;
}

export function FloatingParticles({ mode, burstKey = 0 }: FloatingParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const prevBurstRef = useRef(burstKey);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const initAmbient = () => {
      const list: Particle[] = [];
      if (mode === 'stars') {
        const count = Math.min(85, Math.floor((width * height) / 16000));
        for (let i = 0; i < count; i++) {
          list.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.04,
            vy: (Math.random() - 0.5) * 0.04,
            size: Math.random() * 1.7 + 0.6,
            alpha: Math.random() * 0.65 + 0.2,
            alphaSpeed: (Math.random() * 0.012 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
            rotation: 0,
            rotationSpeed: 0,
            color: Math.random() > 0.35 ? '250, 240, 215' : '198, 166, 107',
            kind: 'star',
          });
        }
      } else {
        const count = mode === 'petals' ? Math.min(26, Math.floor(width / 55)) : 18;
        const palette = [
          '201, 143, 140', // muted rose
          '231, 199, 195', // dusty pink
          '198, 166, 107', // warm gold
        ];
        for (let i = 0; i < count; i++) {
          const isPetal = mode === 'petals' && i % 3 === 0;
          list.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.35) * 0.28,
            vy: isPetal ? Math.random() * 0.32 + 0.14 : -(Math.random() * 0.18 + 0.06),
            size: isPetal ? Math.random() * 5 + 4 : Math.random() * 2.2 + 1,
            alpha: Math.random() * 0.36 + 0.14,
            alphaSpeed: 0.004,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.015,
            color: palette[i % palette.length],
            kind: isPetal ? 'petal' : 'glow',
          });
        }
      }
      particlesRef.current = list;
    };

    initAmbient();

    let rafId = 0;

    const renderStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    if (reducedMotion) {
      renderStatic();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const nextParticles: Particle[] = [];

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (p.kind === 'confetti' && p.maxLife !== undefined && p.life !== undefined) {
          p.life += 1;
          p.vy += 0.045; // gentle gravity
          p.vx *= 0.99;
          const fade = Math.max(0, 1 - p.life / p.maxLife);
          if (p.life >= p.maxLife) continue;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha * fade})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          nextParticles.push(p);
          continue;
        }

        if (p.kind === 'star') {
          p.alpha += p.alphaSpeed;
          if (p.alpha >= 0.88 || p.alpha <= 0.16) {
            p.alphaSpeed *= -1;
          }
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        if (p.kind === 'petal') {
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        nextParticles.push(p);
      }

      particlesRef.current = nextParticles;
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  useEffect(() => {
    if (burstKey === prevBurstRef.current) return;
    prevBurstRef.current = burstKey;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const originX = width * 0.5;
    const originY = height * 0.45;
    const colors = ['198, 166, 107', '201, 143, 140', '231, 199, 195', '250, 240, 215'];

    for (let i = 0; i < 64; i++) {
      const angle = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.25;
      const speed = Math.random() * 4.5 + 1.8;
      particlesRef.current.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: Math.random() * 4.5 + 2.5,
        alpha: 0.9,
        alphaSpeed: 0,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        color: colors[i % colors.length],
        kind: 'confetti',
        life: 0,
        maxLife: 130 + Math.floor(Math.random() * 45),
      });
    }
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
