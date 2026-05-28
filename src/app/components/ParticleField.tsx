import { useMemo, type CSSProperties } from 'react';

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  opacity: number;
  blur: number;
  floatDuration: number;
  flickerDuration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

export function ParticleField({ count = 28 }: { count?: number }) {
  const particles = useMemo<Particle[]>(() => {
    const items: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const size = 1 + Math.random() * 2.2;
      items.push({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size,
        opacity: 0.15 + Math.random() * 0.35,
        blur: Math.random() * 2,
        floatDuration: 10 + Math.random() * 10,
        flickerDuration: 3 + Math.random() * 4,
        delay: Math.random() * 6,
        driftX: (Math.random() * 2 - 1) * 18,
        driftY: (Math.random() * 2 - 1) * 14,
      });
    }
    return items;
  }, [count]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {particles.map((p) => {
        const style: CSSProperties = {
          position: 'absolute',
          left: `${p.left}%`,
          top: `${p.top}%`,
          width: p.size,
          height: p.size,
          borderRadius: '50%',
          background: 'rgba(255, 215, 0, 0.9)',
          opacity: p.opacity,
          filter: `blur(${p.blur}px)`,
          boxShadow: '0 0 10px rgba(255, 215, 0, 0.35)',
          transform: 'translate3d(0, 0, 0)',
          animation: `particle-float ${p.floatDuration}s ease-in-out ${p.delay}s infinite, particle-flicker ${p.flickerDuration}s ease-in-out ${p.delay * 0.6}s infinite`,
          ['--drift-x' as any]: `${p.driftX}px`,
          ['--drift-y' as any]: `${p.driftY}px`,
        };

        return <span key={p.id} style={style} />;
      })}

      <style>{`
        @keyframes particle-float {
          0% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(var(--drift-x), var(--drift-y), 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes particle-flicker {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
