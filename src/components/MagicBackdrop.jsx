import { useEffect, useRef, useState } from 'react';
import { getAppTheme } from '../utils/theme';

export default function MagicBackdrop() {
  const canvasRef = useRef(null);
  const [theme, setTheme] = useState(() => getAppTheme());

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const isLight = theme === 'gold';
    const isDarkGold = theme === 'dark-gold';

    const particles = Array.from({ length: 88 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.5 + 0.8,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -Math.random() * 0.3 - 0.08,
      alpha: Math.random() * 0.75 + 0.2,
      primary: Math.random() > 0.4,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 0) p.y = canvas.height;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

        if (isLight) {
          ctx.fillStyle = p.primary
            ? `rgba(180, 125, 20, ${p.alpha * 0.65})`
            : `rgba(124, 58, 237, ${p.alpha * 0.45})`;
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.primary ? 'rgba(217, 160, 40, 0.5)' : 'rgba(139, 92, 246, 0.4)';
        } else if (isDarkGold) {
          ctx.fillStyle = p.primary
            ? `rgba(255, 224, 102, ${p.alpha})`
            : `rgba(192, 132, 256, ${p.alpha})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.primary ? '#ffe066' : '#c084fc';
        } else {
          ctx.fillStyle = p.primary
            ? `rgba(56, 189, 248, ${p.alpha})`
            : `rgba(232, 121, 249, ${p.alpha})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.primary ? '#38bdf8' : '#e879f9';
        }

        ctx.fill();
      }
      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  const isLight = theme === 'gold';
  const isDarkGold = theme === 'dark-gold';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background: isLight
          ? 'linear-gradient(160deg, #faf6fe 0%, #ede2f8 50%, #e4d4f4 100%)'
          : isDarkGold
          ? '#090514'
          : '#090616',
        overflow: 'hidden',
        transition: 'background 0.35s ease',
      }}
    >
      {isLight ? (
        <>
          <div style={{ position: 'absolute', top: '6%', left: '-12%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(192,132,252,0.28) 0%, rgba(192,132,252,0) 70%)', filter: 'blur(38px)' }} />
          <div style={{ position: 'absolute', top: '38%', right: '-15%', width: '340px', height: '340px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,196,81,0.32) 0%, rgba(245,196,81,0) 70%)', filter: 'blur(42px)' }} />
          <div style={{ position: 'absolute', bottom: '5%', left: '10%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(167,139,250,0.25) 0%, rgba(167,139,250,0) 70%)', filter: 'blur(45px)' }} />
        </>
      ) : isDarkGold ? (
        <>
          <div style={{ position: 'absolute', top: '8%', left: '-12%', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.5) 0%, rgba(168,85,247,0) 70%)', filter: 'blur(35px)' }} />
          <div style={{ position: 'absolute', top: '38%', right: '-15%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(226,194,117,0.45) 0%, rgba(226,194,117,0) 70%)', filter: 'blur(40px)' }} />
          <div style={{ position: 'absolute', bottom: '5%', left: '10%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,189,248,0.4) 0%, rgba(56,189,248,0) 70%)', filter: 'blur(45px)' }} />
        </>
      ) : (
        <>
          <div style={{ position: 'absolute', top: '8%', left: '-12%', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, rgba(168,85,247,0) 70%)', filter: 'blur(35px)' }} />
          <div style={{ position: 'absolute', top: '38%', right: '-15%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,189,248,0.38) 0%, rgba(56,189,248,0) 70%)', filter: 'blur(40px)' }} />
          <div style={{ position: 'absolute', bottom: '5%', left: '10%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,121,249,0.32) 0%, rgba(232,121,249,0) 70%)', filter: 'blur(45px)' }} />
        </>
      )}
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
