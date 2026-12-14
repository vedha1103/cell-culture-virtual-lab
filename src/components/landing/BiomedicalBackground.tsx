import { useEffect, useRef } from 'react';

interface CellParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  tone: 'ink' | 'slate' | 'teal';
}

interface BiomedicalBackgroundProps {
  intense?: boolean;
}

/**
 * Clean 60 FPS Canvas animation rendering drifting mammalian cells
 * and a rotating DNA double helix in subtle Dark Ink Blue & slate tones.
 */
export function BiomedicalBackground({ intense = false }: BiomedicalBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const cellCount = intense ? 24 : 18;
    const cells: CellParticle[] = Array.from({ length: cellCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.2 - 0.06,
      r: 14 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
      tone: i % 3 === 0 ? 'ink' : i % 3 === 1 ? 'slate' : 'teal',
    }));

    let t = 0;

    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (const c of cells) {
        c.x += c.vx;
        c.y += c.vy;
        if (c.x < -60) c.x = width + 60;
        if (c.x > width + 60) c.x = -60;
        if (c.y < -60) c.y = height + 60;
        if (c.y > height + 60) c.y = -60;

        const wobble = 1 + Math.sin(t * 1.3 + c.phase) * 0.035;
        const rx = c.r * wobble;

        ctx.beginPath();
        ctx.arc(c.x, c.y, rx, 0, Math.PI * 2);
        ctx.fillStyle =
          c.tone === 'ink'
            ? 'rgba(15, 42, 74, 0.045)'
            : c.tone === 'slate'
            ? 'rgba(30, 78, 121, 0.045)'
            : 'rgba(46, 139, 87, 0.04)';
        ctx.fill();
        ctx.lineWidth = 1.15;
        ctx.strokeStyle =
          c.tone === 'ink'
            ? 'rgba(15, 42, 74, 0.16)'
            : c.tone === 'slate'
            ? 'rgba(30, 78, 121, 0.16)'
            : 'rgba(46, 139, 87, 0.15)';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(c.x + rx * 0.14, c.y - rx * 0.08, rx * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 42, 74, 0.12)';
        ctx.fill();
      }

      // Rotating DNA double helix
      const helixCenterX = intense ? width * 0.5 : width * 0.82;
      const helixTop = height * 0.12;
      const helixHeight = height * 0.76;
      const rungs = 24;
      const amplitude = Math.min(76, width * 0.075);

      for (let i = 0; i < rungs; i++) {
        const frac = i / (rungs - 1);
        const y = helixTop + frac * helixHeight;
        const angle = frac * Math.PI * 3.4 + t * 1.0;
        const x1 = helixCenterX + Math.sin(angle) * amplitude;
        const x2 = helixCenterX - Math.sin(angle) * amplitude;
        const depth1 = (Math.cos(angle) + 1) * 0.5;
        const depth2 = 1 - depth1;

        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.strokeStyle = 'rgba(15, 42, 74, 0.12)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x1, y, 3.2 + depth1 * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15, 42, 74, ${0.18 + depth1 * 0.38})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x2, y, 3.2 + depth2 * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(30, 78, 121, ${0.16 + depth2 * 0.36})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intense]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
