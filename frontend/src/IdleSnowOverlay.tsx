import React, { useEffect, useRef, useState } from 'react';

interface IdleSnowOverlayProps {
  enabled: boolean;
  isLightTheme: boolean;
  previewTrigger: number;
  idleMs?: number;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  swing: number;
  alpha: number;
  crystal: boolean;
}

const IdleSnowOverlay: React.FC<IdleSnowOverlayProps> = ({
  enabled,
  isLightTheme,
  previewTrigger,
  idleMs = 30000,
}) => {
  const [snowing, setSnowing] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowingRef = useRef(false);
  const graceUntilRef = useRef(0);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    snowingRef.current = snowing;
  }, [snowing]);

  // Manual preview from Settings (ignores the triggering click for 350ms)
  useEffect(() => {
    if (previewTrigger <= 0) return;
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    graceUntilRef.current = Date.now() + 350;
    setFadingOut(false);
    setSnowing(true);
  }, [previewTrigger]);

  // Idle timer + click-only dismissal (mousemove intentionally does NOT stop snowfall)
  useEffect(() => {
    if (!enabled && previewTrigger === 0) {
      setSnowing(false);
      setFadingOut(false);
      return;
    }

    let idleTimer: number | null = null;
    let lastMoveReset = 0;

    const scheduleIdle = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (!enabled) return;
      idleTimer = window.setTimeout(() => {
        if (!snowingRef.current) {
          setFadingOut(false);
          setSnowing(true);
        }
      }, idleMs);
    };

    const dismissOnClick = () => {
      if (Date.now() < graceUntilRef.current) return;
      if (snowingRef.current) {
        setFadingOut(true);
        if (fadeTimerRef.current !== null) {
          window.clearTimeout(fadeTimerRef.current);
        }
        fadeTimerRef.current = window.setTimeout(() => {
          setSnowing(false);
          setFadingOut(false);
          fadeTimerRef.current = null;
        }, 420);
      }
      scheduleIdle();
    };

    const onPreSnowActivity = () => {
      if (snowingRef.current) return;
      scheduleIdle();
    };

    const onMouseMove = () => {
      // Never cancel active snowfall when moving the mouse!
      if (snowingRef.current) return;
      const now = Date.now();
      if (now - lastMoveReset > 1200) {
        lastMoveReset = now;
        scheduleIdle();
      }
    };

    scheduleIdle();
    window.addEventListener('pointerdown', dismissOnClick, { capture: true, passive: true });
    window.addEventListener('keydown', onPreSnowActivity, { capture: true, passive: true });
    window.addEventListener('wheel', onPreSnowActivity, { capture: true, passive: true });
    window.addEventListener('mousemove', onMouseMove, { capture: true, passive: true });

    return () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      window.removeEventListener('pointerdown', dismissOnClick, true);
      window.removeEventListener('keydown', onPreSnowActivity, true);
      window.removeEventListener('wheel', onPreSnowActivity, true);
      window.removeEventListener('mousemove', onMouseMove, true);
    };
  }, [enabled, idleMs, previewTrigger]);

  // Mount Canvas & animate ONLY while snowing (0 CPU & 0 RAM otherwise)
  useEffect(() => {
    if (!snowing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(82, Math.max(44, Math.floor(width / 18)));
    const flakes: Snowflake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height - height * 0.2,
      r: 1.4 + Math.random() * 3.1,
      vy: 0.45 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      swing: 0.35 + Math.random() * 0.75,
      alpha: 0.4 + Math.random() * 0.52,
      crystal: i % 5 === 0,
    }));

    let lastTime = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * (dt * 60);
        f.x += (f.vx + Math.sin(t * 0.9 + f.phase) * f.swing * 0.45) * (dt * 60);

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x < -12) f.x = width + 12;
        if (f.x > width + 12) f.x = -12;

        ctx.save();
        ctx.globalAlpha = f.alpha;

        if (f.crystal && f.r >= 2.6) {
          ctx.strokeStyle = isLightTheme ? 'rgba(56, 189, 248, 0.85)' : 'rgba(224, 242, 254, 0.95)';
          ctx.lineWidth = 1.05;
          const arm = f.r * 1.55;
          for (let a = 0; a < 3; a++) {
            const ang = (a * Math.PI) / 3 + t * 0.22 + f.phase;
            const dx = Math.cos(ang) * arm;
            const dy = Math.sin(ang) * arm;
            ctx.beginPath();
            ctx.moveTo(f.x - dx, f.y - dy);
            ctx.lineTo(f.x + dx, f.y + dy);
            ctx.stroke();
          }
        } else {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
          if (isLightTheme) {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            grad.addColorStop(0.55, 'rgba(125, 211, 252, 0.72)');
            grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
          } else {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.65)');
            grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [snowing, isLightTheme]);

  if (!snowing) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-500 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    />
  );
};

export default IdleSnowOverlay;
