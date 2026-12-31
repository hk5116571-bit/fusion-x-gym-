import {useEffect, useRef} from 'react';

interface FireworksCanvasProps {
  paused: boolean;
  burstTrigger: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

const PALETTE = ['#f5b942', '#ff6b00', '#fff8e7', '#ffd666', '#ff9429'];

export default function FireworksCanvas({paused, burstTrigger}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const launchBurstRef = useRef<((count: number) => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastLaunch = 0;

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const explode = (x: number, y: number, count = 42) => {
      const primaryColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = Math.random() * 3.8 + 1.4;
        const useAccent = Math.random() > 0.35;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.011 + 0.011,
          radius: Math.random() * 1.4 + 1.4,
          color: useAccent ? primaryColor : '#fff7e0',
        });
      }
      // Cap particle array for steady 60fps on mobile devices
      if (particles.length > 520) {
        particles.splice(0, particles.length - 520);
      }
    };

    const launchRocket = (x?: number, targetY?: number) => {
      const startX = x ?? Math.random() * width * 0.8 + width * 0.1;
      const destY = targetY ?? Math.random() * height * 0.42 + height * 0.1;
      rockets.push({
        x: startX,
        y: height + 10,
        vy: -(Math.random() * 3.2 + 7.2),
        targetY: destY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      });
    };

    launchBurstRef.current = (count: number) => {
      for (let i = 0; i < count; i++) {
        const x = width * (0.16 + (i / Math.max(count - 1, 1)) * 0.68) + (Math.random() - 0.5) * 70;
        const y = height * (0.16 + Math.random() * 0.28);
        explode(x, y, 46);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (pausedRef.current) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest('button, a, input, label, textarea, [data-interactive="true"]')) {
        return;
      }
      explode(event.clientX, event.clientY, 44);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown);

    // Subtle opening salute
    if (!pausedRef.current) {
      explode(width * 0.24, height * 0.24, 38);
      explode(width * 0.78, height * 0.2, 38);
    }

    const animate = (timestamp: number) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = pausedRef.current ? 'rgba(7, 6, 5, 0.35)' : 'rgba(7, 6, 5, 0.18)';
      ctx.fillRect(0, 0, width, height);

      if (!pausedRef.current && timestamp - lastLaunch > 1150) {
        lastLaunch = timestamp;
        launchRocket();
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy += 0.08;

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffe299';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r.x, r.y, 44);
          rockets.splice(i, 1);
        }
      }

      // Update burst particles
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.988;
        p.vy += 0.042;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      launchBurstRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (burstTrigger > 0 && launchBurstRef.current) {
      launchBurstRef.current(3);
    }
  }, [burstTrigger]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
