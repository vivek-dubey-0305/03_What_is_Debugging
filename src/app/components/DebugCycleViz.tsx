import { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';

/* ── Stage visual sub-components ─────────────────────────── */

function BreakpointViz() {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
      {[
        { n: '01', text: 'mov eax, [ebp-4]', active: false },
        { n: '02', text: 'add eax, 1', active: false },
        { n: '03', text: 'cmp eax, 0xFF', active: true },
        { n: '04', text: 'jne 0x400520', active: false },
        { n: '05', text: 'ret', active: false },
      ].map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '5px 10px',
            marginBottom: 3,
            borderRadius: 5,
            background: line.active ? 'rgba(255, 80, 80, 0.12)' : 'transparent',
            border: line.active ? '1px solid rgba(255, 80, 80, 0.3)' : '1px solid transparent',
          }}
        >
          <span style={{ color: '#333', fontSize: 10, width: 20, textAlign: 'right' }}>{line.n}</span>
          {line.active ? (
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF4444', boxShadow: '0 0 10px #FF4444', flexShrink: 0 }}
            />
          ) : (
            <div style={{ width: 10, height: 10, flexShrink: 0 }} />
          )}
          <span style={{ color: line.active ? '#FF8888' : '#888' }}>{line.text}</span>
          {line.active && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ marginLeft: 'auto', color: '#FF4444', fontSize: 10 }}
            >
              ← BREAK
            </motion.span>
          )}
        </motion.div>
      ))}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        style={{
          marginTop: 10,
          padding: '6px 10px',
          background: 'rgba(255, 80, 80, 0.08)',
          border: '1px solid rgba(255, 80, 80, 0.2)',
          borderRadius: 5,
          color: '#FF6666',
          fontSize: 11,
          letterSpacing: '0.05em',
        }}
      >
        Breakpoint 1 at 0x400518: cmp eax, 0xFF
      </motion.div>
    </div>
  );
}

function PauseViz() {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, textAlign: 'center' }}>
      <motion.div
        animate={{
          boxShadow: ['0 0 20px rgba(255,215,0,0.3)', '0 0 50px rgba(255,215,0,0.7)', '0 0 20px rgba(255,215,0,0.3)'],
          borderColor: ['rgba(255,215,0,0.3)', 'rgba(255,215,0,0.8)', 'rgba(255,215,0,0.3)'],
        }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{
          border: '2px solid rgba(255,215,0,0.4)',
          borderRadius: 10,
          padding: '18px 20px',
          marginBottom: 12,
        }}
      >
        <div style={{ color: '#FFD700', fontSize: 32, marginBottom: 6 }}>⏸</div>
        <div style={{ color: '#FFD700', fontSize: 14, fontWeight: 700, letterSpacing: '0.15em' }}>PROGRAM PAUSED</div>
        <div style={{ color: '#555', fontSize: 11, marginTop: 4 }}>execution suspended at 0x400518</div>
      </motion.div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {[
          { label: 'PID', value: '4821' },
          { label: 'STATUS', value: 'FROZEN' },
          { label: 'PC', value: '0x400518' },
          { label: 'THREAD', value: '1 of 1' },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            style={{
              padding: '6px 10px',
              background: 'rgba(255,215,0,0.04)',
              border: '1px solid rgba(255,215,0,0.12)',
              borderRadius: 5,
              textAlign: 'left',
            }}
          >
            <div style={{ color: '#555', fontSize: 10 }}>{item.label}</div>
            <div style={{ color: '#FFD700', fontSize: 12 }}>{item.value}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function InspectViz() {
  const panels = [
    {
      title: 'MEMORY',
      color: '#88AAFF',
      rows: [
        ['0x7ffe10', '0x00', '0x00', '0x42', '0xFF'],
        ['0x7ffe14', '0x10', '0x1A', '0x00', '0x3C'],
        ['0x7ffe18', '0xFF', '0xFF', '0x7F', '0x00'],
      ],
    },
    {
      title: 'REGISTERS',
      color: '#FF88AA',
      rows: [
        ['EAX', '=', '0x000000FF'],
        ['EBX', '=', '0x0000001A'],
        ['ECX', '=', '0x00000000'],
        ['EBP', '=', '0x7ffe1400'],
      ],
    },
    {
      title: 'VARIABLES',
      color: '#88FFAA',
      rows: [
        ['x', '=', '42'],
        ['ptr', '=', '0x7ffe10'],
        ['count', '=', '255'],
        ['flag', '=', 'true'],
      ],
    },
  ];

  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
      {panels.map((panel, pi) => (
        <motion.div
          key={pi}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: pi * 0.18 }}
          style={{
            marginBottom: 8,
            border: `1px solid ${panel.color}22`,
            borderRadius: 6,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background: `${panel.color}15`,
              padding: '4px 10px',
              color: panel.color,
              fontSize: 10,
              letterSpacing: '0.1em',
              fontWeight: 700,
            }}
          >
            {panel.title}
          </div>
          <div style={{ padding: '6px 10px', background: 'rgba(0,0,0,0.4)' }}>
            {panel.rows.map((row, ri) => (
              <motion.div
                key={ri}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: pi * 0.18 + ri * 0.08 }}
                style={{
                  display: 'flex',
                  gap: 8,
                  color: '#888',
                  lineHeight: 1.6,
                }}
              >
                {row.map((cell, ci) => (
                  <span key={ci} style={{ color: ci === 0 ? panel.color : ci === row.length - 1 ? '#D0D0D0' : '#555' }}>
                    {cell}
                  </span>
                ))}
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ContinueViz() {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
      {[
        { n: '03', text: 'cmp eax, 0xFF', done: true },
        { n: '04', text: 'jne 0x400520', active: true },
        { n: '05', text: 'ret', pending: true },
      ].map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.15 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 10px',
            marginBottom: 4,
            borderRadius: 5,
            background: line.active ? 'rgba(0, 255, 65, 0.08)' : 'transparent',
            border: line.active ? '1px solid rgba(0,255,65,0.2)' : '1px solid transparent',
          }}
        >
          <span style={{ color: '#333', fontSize: 10, width: 20, textAlign: 'right' }}>{line.n}</span>
          {line.active ? (
            <motion.span
              animate={{ x: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              style={{ color: '#00FF41', fontSize: 14 }}
            >
              →
            </motion.span>
          ) : line.done ? (
            <span style={{ color: '#00FF41', fontSize: 12 }}>✓</span>
          ) : (
            <div style={{ width: 14 }} />
          )}
          <span style={{ color: line.done ? '#555' : line.active ? '#88FF99' : '#666' }}>{line.text}</span>
        </motion.div>
      ))}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        style={{
          marginTop: 12,
          padding: '8px 12px',
          background: 'rgba(0, 255, 65, 0.06)',
          border: '1px solid rgba(0,255,65,0.2)',
          borderRadius: 6,
          color: '#00FF41',
          fontSize: 11,
        }}
      >
        Continuing execution… program running normally.
      </motion.div>
    </div>
  );
}

/* ── Stage config ─────────────────────────────────────────── */

const stages = [
  {
    number: '01',
    name: 'BREAKPOINT',
    tagline: 'Set the trap',
    color: '#FF4444',
    glow: 'rgba(255, 68, 68, 0.3)',
    description:
      'A breakpoint is a marker placed inside a program where execution will intentionally stop.',
    Viz: BreakpointViz,
  },
  {
    number: '02',
    name: 'PAUSE',
    tagline: 'Freeze execution',
    color: '#FFD700',
    glow: 'rgba(255, 215, 0, 0.3)',
    description:
      'Once execution reaches the breakpoint, the debugger pauses the program. It is now frozen in memory.',
    Viz: PauseViz,
  },
  {
    number: '03',
    name: 'INSPECT',
    tagline: 'Expose internals',
    color: '#88AAFF',
    glow: 'rgba(136, 170, 255, 0.3)',
    description:
      'The internal state becomes fully visible: memory addresses, register values, variables, and stack frames.',
    Viz: InspectViz,
  },
  {
    number: '04',
    name: 'CONTINUE',
    tagline: 'Resume & repeat',
    color: '#00FF41',
    glow: 'rgba(0, 255, 65, 0.3)',
    description:
      'After inspection, execution resumes normally. The cycle can repeat at any point in the program.',
    Viz: ContinueViz,
  },
];

/* ── Main component ───────────────────────────────────────── */

export function DebugCycleViz() {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const stage = stages[active];

  return (
    <div ref={ref}>
      {/* Stage selector tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
          marginBottom: 24,
        }}
      >
        {stages.map((s, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.1, duration: 0.45 }}
            onClick={() => setActive(i)}
            style={{
              padding: '12px 8px',
              background: active === i ? `${s.color}18` : 'rgba(255,255,255,0.02)',
              border: `1px solid ${active === i ? s.color : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 8,
              cursor: 'pointer',
              fontFamily: "'JetBrains Mono', monospace",
              textAlign: 'center',
              transition: 'all 0.2s',
              boxShadow: active === i ? `0 0 20px ${s.glow}` : 'none',
            }}
          >
            <div
              style={{
                color: active === i ? s.color : '#444',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.1em',
                marginBottom: 4,
              }}
            >
              {s.number}
            </div>
            <div
              style={{
                color: active === i ? s.color : '#666',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.05em',
              }}
            >
              {s.name}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Active stage content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35 }}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            padding: 24,
            background: `${stage.color}08`,
            border: `1px solid ${stage.color}25`,
            borderRadius: 12,
            boxShadow: `0 0 40px ${stage.glow}`,
          }}
        >
          {/* Left: description */}
          <div>
            <div
              style={{
                color: stage.color,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.15em',
                marginBottom: 6,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              STAGE {stage.number}
            </div>
            <div
              style={{
                color: stage.color,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 26,
                marginBottom: 8,
                letterSpacing: '0.05em',
                textShadow: `0 0 20px ${stage.glow}`,
              }}
            >
              {stage.name}
            </div>
            <div
              style={{
                color: '#888',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontStyle: 'italic',
                marginBottom: 16,
              }}
            >
              {stage.tagline}
            </div>
            <div
              style={{
                color: '#C0C0C0',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 13,
                lineHeight: 1.8,
              }}
            >
              {stage.description}
            </div>

            {/* Arrow to next */}
            {active < stages.length - 1 && (
              <motion.button
                whileHover={{ x: 4 }}
                onClick={() => setActive(active + 1)}
                style={{
                  marginTop: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'none',
                  border: `1px solid ${stage.color}40`,
                  borderRadius: 6,
                  padding: '8px 14px',
                  cursor: 'pointer',
                  color: stage.color,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                }}
              >
                Next: {stages[active + 1].name}
                <span>→</span>
              </motion.button>
            )}
          </div>

          {/* Right: visual */}
          <div
            style={{
              background: 'rgba(0,0,0,0.4)',
              border: `1px solid ${stage.color}15`,
              borderRadius: 8,
              padding: 16,
            }}
          >
            <stage.Viz />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Flow indicator */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          marginTop: 16,
          justifyContent: 'center',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
          color: '#333',
        }}
      >
        {stages.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: i <= active ? s.color : '#222',
                boxShadow: i === active ? `0 0 10px ${s.glow}` : 'none',
                cursor: 'pointer',
              }}
              onClick={() => setActive(i)}
            />
            {i < stages.length - 1 && (
              <div
                style={{
                  width: 40,
                  height: 1,
                  background: i < active ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.05)',
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
