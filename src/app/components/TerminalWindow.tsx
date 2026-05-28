import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';

export interface TLine {
  text: string;
  type?: 'cmd' | 'out' | 'gdb' | 'err' | 'info' | 'dim' | 'yellow' | 'blank';
  delay?: number;
}

interface Props {
  title?: string;
  lines: TLine[];
  minHeight?: number;
  startDelay?: number;
}

function lineColor(type?: string): string {
  switch (type) {
    case 'cmd': return '#E0E0E0';
    case 'gdb': return '#FFD700';
    case 'out': return '#A0A0A0';
    case 'err': return '#FF5555';
    case 'info': return '#88B4FF';
    case 'dim': return '#444';
    case 'yellow': return '#FFD700';
    case 'blank': return 'transparent';
    default: return '#C8C8C8';
  }
}

function linePrefix(type?: string): string {
  switch (type) {
    case 'cmd': return '$ ';
    case 'gdb': return '(gdb) ';
    default: return '';
  }
}

function prefixColor(type?: string): string {
  switch (type) {
    case 'cmd': return '#00FF41';
    case 'gdb': return '#FFD700';
    default: return 'transparent';
  }
}

export function TerminalWindow({ title = 'terminal', lines, minHeight = 180, startDelay = 300 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isInView) return;
    let idx = 0;
    let cancelled = false;

    const step = () => {
      if (cancelled || idx >= lines.length) {
        if (!cancelled) setDone(true);
        return;
      }
      idx++;
      setShown(idx);
      const delay = lines[idx - 1].delay ?? 120;
      setTimeout(step, delay);
    };

    const t = setTimeout(step, startDelay);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [isInView]);

  return (
    <div
      ref={ref}
      style={{
        background: '#080808',
        border: '1px solid rgba(255, 215, 0, 0.22)',
        borderRadius: 10,
        overflow: 'hidden',
        fontFamily: "'JetBrains Mono', monospace",
        boxShadow: '0 0 40px rgba(255, 215, 0, 0.07), 0 4px 32px rgba(0,0,0,0.6)',
      }}
    >
      {/* macOS-style titlebar */}
      <div
        style={{
          background: '#111',
          padding: '10px 16px',
          borderBottom: '1px solid rgba(255, 215, 0, 0.12)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', gap: 6 }}>
          {(['#FF5F57', '#FEBC2E', '#28C840'] as const).map((c, i) => (
            <div
              key={i}
              style={{ width: 12, height: 12, borderRadius: '50%', background: c, opacity: 0.85 }}
            />
          ))}
        </div>
        <span style={{ color: '#555', fontSize: 12, marginLeft: 10, letterSpacing: '0.05em' }}>
          {title}
        </span>
      </div>

      {/* Terminal body */}
      <div style={{ padding: '18px 22px', minHeight, position: 'relative' }}>
        {lines.slice(0, shown).map((line, i) => {
          if (line.type === 'blank') {
            return <div key={i} style={{ height: 8 }} />;
          }
          return (
            <div
              key={i}
              style={{
                color: lineColor(line.type),
                fontSize: 13,
                lineHeight: 1.75,
                whiteSpace: 'pre',
                display: 'flex',
              }}
            >
              {(line.type === 'cmd' || line.type === 'gdb') && (
                <span style={{ color: prefixColor(line.type), userSelect: 'none', flexShrink: 0 }}>
                  {linePrefix(line.type)}
                </span>
              )}
              <span>{line.text}</span>
            </div>
          );
        })}

        {/* Blinking cursor while typing */}
        {!done && shown < lines.length && (
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 15,
              background: '#FFD700',
              verticalAlign: 'middle',
              borderRadius: 1,
            }}
            className="animate-blink"
          />
        )}

        {/* Steady cursor when done */}
        {done && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            {lines[lines.length - 1]?.type === 'gdb' && (
              <span style={{ color: '#FFD700', fontSize: 13 }}>(gdb) </span>
            )}
            {lines[lines.length - 1]?.type === 'cmd' && (
              <span style={{ color: '#00FF41', fontSize: 13 }}>$ </span>
            )}
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 15,
                background: '#FFD700',
                opacity: 0.8,
                borderRadius: 1,
              }}
              className="animate-blink"
            />
          </div>
        )}
      </div>

      <style>{`
        .animate-blink {
          animation: tb-blink 1.1s step-end infinite;
        }
        @keyframes tb-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
