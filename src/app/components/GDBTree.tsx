import { useRef } from 'react';
import { motion, useInView } from 'motion/react';

const caps = [
  { label: 'Pause Program Execution', icon: '⏸' },
  { label: 'Execute Step-by-Step', icon: '⏭' },
  { label: 'Inspect Variables', icon: '🔍' },
  { label: 'Inspect Registers', icon: '⚙' },
  { label: 'Inspect Memory', icon: '🧠' },
  { label: 'Analyze Crashes', icon: '💥' },
  { label: 'Observe Stack Frames', icon: '📚' },
  { label: 'Control Execution Flow', icon: '🎮' },
];

export function GDBTree() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <div ref={ref} style={{ fontFamily: "'JetBrains Mono', monospace", position: 'relative' }}>
      {/* SVG connector lines */}
      <svg
        style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        overflow="visible"
      >
        {caps.map((_, i) => (
          <motion.line
            key={i}
            x1="28"
            y1="32"
            x2="28"
            y2={`${52 + i * 56}px`}
            stroke="rgba(255, 215, 0, 0.25)"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
            transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
          />
        ))}
      </svg>

      {/* Root node */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={isInView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.5 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          marginBottom: 6,
          paddingBottom: 14,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 8,
            background: 'rgba(255, 215, 0, 0.1)',
            border: '2px solid #FFD700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFD700',
            fontSize: 20,
            fontWeight: 800,
            flexShrink: 0,
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.3)',
          }}
        >
          GDB
        </div>
        <div>
          <div style={{ color: '#FFD700', fontSize: 15, fontWeight: 700 }}>GNU Debugger</div>
          <div style={{ color: '#666', fontSize: 12, marginTop: 2 }}>GNU Project · Systems Debugger</div>
        </div>
      </motion.div>

      {/* Capability items */}
      <div style={{ paddingLeft: 28 }}>
        {caps.map((cap, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.25 + i * 0.09, duration: 0.45, ease: 'easeOut' }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              marginBottom: 6,
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 215, 0, 0.1)',
              borderRadius: 7,
              cursor: 'default',
              position: 'relative',
            }}
            whileHover={{
              background: 'rgba(255, 215, 0, 0.06)',
              borderColor: 'rgba(255, 215, 0, 0.35)',
              x: 4,
              transition: { duration: 0.15 },
            }}
          >
            {/* Connector stub */}
            <div
              style={{
                position: 'absolute',
                left: -28,
                top: '50%',
                width: 22,
                height: 1,
                background: 'rgba(255, 215, 0, 0.25)',
              }}
            />
            {/* Dot */}
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#FFD700',
                boxShadow: '0 0 8px rgba(255, 215, 0, 0.7)',
                flexShrink: 0,
              }}
            />
            {/* Label */}
            <span style={{ color: '#D0D0D0', fontSize: 13, letterSpacing: '0.02em' }}>
              {cap.label}
            </span>
            {/* Corner badge */}
            <span
              style={{
                marginLeft: 'auto',
                color: 'rgba(255, 215, 0, 0.4)',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
