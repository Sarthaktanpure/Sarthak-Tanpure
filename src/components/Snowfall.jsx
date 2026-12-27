import { useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';

const STORAGE_KEY = 'portfolio-snow-enabled';

function readPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export default function Snowfall() {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(readPreference);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled || reducedMotion) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime = 0;
    let flakes = [];
    const random = (min, max) => min + Math.random() * (max - min);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width <= 640 ? 40 : 100;
      flakes = Array.from({ length: count }, () => ({
        x: random(0, width), y: random(0, height), radius: random(1.2, 3.2),
        speed: random(15, 38), drift: random(7, 21), phase: random(0, Math.PI * 2),
        opacity: random(0.48, 0.88), crystal: Math.random() > 0.76,
      }));
    };

    const draw = (time) => {
      if (document.hidden) {
        previousTime = 0;
        frame = 0;
        return;
      }
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      context.clearRect(0, 0, width, height);

      // A soft, deep snowdrift anchors the effect along the viewport's bottom edge.
      const bankHeight = Math.max(78, Math.min(138, height * 0.16));
      const bankTop = height - bankHeight;
      const drawBank = (offset, amplitude, alpha) => {
        context.beginPath();
        context.moveTo(0, height);
        context.lineTo(0, bankTop + offset);
        for (let x = 0; x <= width + 48; x += 48) {
          const y = bankTop + offset + Math.sin(x * 0.012 + 1.3) * amplitude + Math.sin(x * 0.027) * amplitude * 0.35;
          context.quadraticCurveTo(x + 24, y - amplitude * 0.7, x + 48, y);
        }
        context.lineTo(width, height);
        context.closePath();
        const gradient = context.createLinearGradient(0, bankTop, 0, height);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, ${Math.min(1, alpha + 0.1)})`);
        context.fillStyle = gradient;
        context.shadowColor = 'rgba(26, 10, 13, 0.28)';
        context.shadowBlur = 12;
        context.fill();
        context.shadowBlur = 0;
        context.strokeStyle = `rgba(26, 10, 13, ${alpha * 0.42})`;
        context.lineWidth = 1.2;
        context.stroke();
      };
      drawBank(22, 12, 0.9);
      drawBank(5, 17, 0.96);

      for (const flake of flakes) {
        flake.y += flake.speed * delta;
        flake.phase += delta * 0.55;
        flake.x += Math.sin(flake.phase) * flake.drift * delta;
        if (flake.y > bankTop + 14) { flake.y = -4; flake.x = random(0, width); }
        if (flake.x < -4) flake.x = width + 4;
        if (flake.x > width + 4) flake.x = -4;
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.phase * 0.18);
        context.shadowColor = `rgba(26, 10, 13, ${flake.opacity * 0.6})`;
        context.shadowBlur = 5;
        context.strokeStyle = `rgba(26, 10, 13, ${flake.opacity * 0.65})`;
        context.lineWidth = Math.max(1, flake.radius * 0.72);
        context.lineCap = 'round';
        if (flake.crystal) {
          for (let arm = 0; arm < 3; arm += 1) {
            context.save();
            context.rotate((Math.PI / 3) * arm);
            context.beginPath();
            context.moveTo(-flake.radius * 1.7, 0);
            context.lineTo(flake.radius * 1.7, 0);
            context.strokeStyle = `rgba(26, 10, 13, ${flake.opacity * 0.28})`;
            context.lineWidth = Math.max(2, flake.radius * 1.25);
            context.stroke();
            context.strokeStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            context.lineWidth = Math.max(1, flake.radius * 0.7);
            context.stroke();
            context.restore();
          }
          context.beginPath();
          context.arc(0, 0, Math.max(0.8, flake.radius * 0.38), 0, Math.PI * 2);
          context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
          context.fill();
        } else {
          context.beginPath();
          context.arc(0, 0, flake.radius, 0, Math.PI * 2);
          context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
          context.fill();
          context.strokeStyle = `rgba(26, 10, 13, ${flake.opacity * 0.28})`;
          context.lineWidth = Math.max(1.5, flake.radius * 1.15);
          context.stroke();
          context.beginPath();
          context.arc(0, 0, flake.radius * 0.72, 0, Math.PI * 2);
          context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
          context.fill();
        }
        context.restore();
      }
      frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (!document.hidden && !frame) {
        previousTime = 0;
        frame = requestAnimationFrame(draw);
      }
    };
    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      context.clearRect(0, 0, width, height);
    };
  }, [enabled, reducedMotion]);

  const toggle = () => {
    setEnabled((current) => {
      const next = !current;
      try { window.localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* Storage may be unavailable. */ }
      return next;
    });
  };

  return (
    <>
      <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />
      <button
        type="button"
        className="snowfall-toggle caption-mono"
        onClick={toggle}
        aria-pressed={enabled}
        aria-label={`Turn snowfall ${enabled ? 'off' : 'on'}`}
        title={`Snowfall ${enabled ? 'on' : 'off'}`}
      >
        <Snowflake size={16} aria-hidden="true" />
        <span>SNOW {enabled ? 'ON' : 'OFF'}</span>
      </button>
    </>
  );
}
