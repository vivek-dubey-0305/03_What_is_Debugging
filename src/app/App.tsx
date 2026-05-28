import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { ParticleField } from './components/ParticleField';
import { TerminalWindow } from './components/TerminalWindow';
import { GDBTree } from './components/GDBTree';
import { DebugCycleViz } from './components/DebugCycleViz';
import { DebuggerSim } from './components/DebuggerSim';

/* ── Shared animation variants ───────────────────────── */
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};
const fadeLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.65, ease: EASE_OUT } },
};
const fadeRight = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.65, ease: EASE_OUT } },
};
const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

/* ── Shared style utils ───────────────────────────────── */
const FONT = "'JetBrains Mono', monospace";
const Y = '#FFD700';
const Y_DIM = 'rgba(255,215,0,0.55)';
const Y_BG = 'rgba(255,215,0,0.06)';
const Y_BORDER = 'rgba(255,215,0,0.2)';
const SECTION_PAD = { padding: '96px 0', position: 'relative' as const };

function SectionLabel({ n, label }: { n: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
      <span
        style={{
          color: Y_DIM,
          fontFamily: FONT,
          fontSize: 12,
          letterSpacing: '0.2em',
          fontWeight: 700,
        }}
      >
        {n}
      </span>
      <div style={{ flex: 1, height: 1, background: Y_BORDER }} />
      <span
        style={{
          color: '#444',
          fontFamily: FONT,
          fontSize: 11,
          letterSpacing: '0.15em',
        }}
      >
        {label}
      </span>
    </div>
  );
}

function SectionTitle({
  children,
  color = Y,
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: 'clamp(28px, 4vw, 52px)',
        fontWeight: 800,
        color,
        lineHeight: 1.15,
        marginBottom: 24,
        letterSpacing: '-0.01em',
      }}
    >
      {children}
    </div>
  );
}

/* ── Hero Section ─────────────────────────────────────── */

function HeroSection({ onOpenDebugger }: { onOpenDebugger: () => void }) {
  const heroInit = 'Initializing debugging session...';
  const heroTitleLines = ['HOW DEBUGGER', '& DEBUGGING', 'WORKS'];
  const heroSub = '— SCROLL TO INSPECT MEMORY';
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);

  return (
    <motion.section
      style={{
        ...SECTION_PAD,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: heroOpacity,
        y: heroY,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{
          width: 'min(860px, 92vw)',
          background: '#070707',
          border: `1px solid ${Y_BORDER}`,
          borderRadius: 12,
          boxShadow: '0 0 60px rgba(255,215,0,0.08), 0 16px 80px rgba(0,0,0,0.6)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            background: '#0E0E0E',
            padding: '10px 16px',
            borderBottom: `1px solid ${Y_BORDER}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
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
          <span style={{ color: '#666', fontSize: 12, letterSpacing: '0.08em' }}>/dev/debugger/init.sh</span>
        </div>

        <div style={{ padding: '28px 34px 36px' }}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 12,
              color: '#777',
              letterSpacing: '0.12em',
              marginBottom: 18,
            }}
          >
            <span
              className="hero-typewriter"
              style={{
                ['--type-steps' as any]: heroInit.length,
                ['--type-letter' as any]: '0.12em',
                ['--type-width' as any]: `calc(${heroInit.length}ch + (${heroInit.length} * var(--type-letter)))`,
                ['--type-delay' as any]: '0.15s',
                ['--type-duration' as any]: '1.1s',
                ['--caret-iterations' as any]: 2,
              }}
            >
              {heroInit}
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT,
              fontSize: 'clamp(34px, 5.5vw, 88px)',
              fontWeight: 800,
              color: Y,
              lineHeight: 1.05,
              textShadow: '0 0 40px rgba(255,215,0,0.35)',
              marginBottom: 20,
              textTransform: 'uppercase',
            }}
          >
            {heroTitleLines.map((line, i) => {
              const isLast = i === heroTitleLines.length - 1;
              return (
                <span
                  key={line}
                  className={`hero-typewriter hero-typewriter-title${isLast ? '' : ' hero-typewriter-no-caret'}`}
                  style={{
                    ['--type-steps' as any]: line.length,
                    ['--type-width' as any]: `${line.length}ch`,
                    ['--type-delay' as any]: `${0.35 + i * 0.55}s`,
                    ['--type-duration' as any]: '1.1s',
                    ['--caret-iterations' as any]: 2,
                  }}
                >
                  {line}
                </span>
              );
            })}
          </div>

          <div
            style={{
              fontFamily: FONT,
              fontSize: 11,
              color: '#777',
              letterSpacing: '0.2em',
            }}
          >
            <span
              className="hero-typewriter"
              style={{
                ['--type-steps' as any]: heroSub.length,
                ['--type-letter' as any]: '0.2em',
                ['--type-width' as any]: `calc(${heroSub.length}ch + (${heroSub.length} * var(--type-letter)))`,
                ['--type-delay' as any]: '2.2s',
                ['--type-duration' as any]: '1.4s',
                ['--caret-iterations' as any]: 2,
              }}
            >
              {heroSub}
            </span>
          </div>

          <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={onOpenDebugger}
              style={{
                padding: '10px 16px',
                borderRadius: 8,
                border: `1px solid ${Y_BORDER}`,
                background: 'rgba(255,215,0,0.12)',
                color: Y,
                fontFamily: FONT,
                fontSize: 12,
                letterSpacing: '0.12em',
                cursor: 'pointer',
              }}
            >
              LAUNCH DEBUGGER
            </button>
            <div
              style={{
                color: '#555',
                fontFamily: FONT,
                fontSize: 11,
                letterSpacing: '0.08em',
                alignSelf: 'center',
              }}
            >
              interactive simulation
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(255,215,0,0.04), transparent 45%, transparent 70%, rgba(255,215,0,0.06))',
            pointerEvents: 'none',
          }}
        />

        <style>{`
          .hero-typewriter {
            display: inline-block;
            white-space: nowrap;
            overflow: hidden;
            width: 0;
            border-right: 2px solid rgba(255, 215, 0, 0.55);
            animation:
              hero-typewriter var(--type-duration, 1.6s) steps(var(--type-steps)) var(--type-delay, 0.4s) forwards,
              hero-caret 0.9s step-end var(--caret-iterations, 2) var(--type-delay, 0.4s) forwards;
          }
          .hero-typewriter-no-caret {
            border-right: 0;
            animation: hero-typewriter var(--type-duration, 1.6s) steps(var(--type-steps)) var(--type-delay, 0.4s) forwards;
          }
          .hero-typewriter-title {
            display: block;
          }
          @keyframes hero-typewriter {
            to { width: var(--type-width); }
          }
          @keyframes hero-caret {
            0% { border-color: rgba(255, 215, 0, 0.55); }
            50% { border-color: transparent; }
            100% { border-color: transparent; }
          }
        `}</style>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        style={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          fontFamily: FONT,
          fontSize: 10,
          color: '#444',
          letterSpacing: '0.2em',
        }}
      >
        SCROLL TO BEGIN
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          style={{ color: Y_DIM, fontSize: 18 }}
        >
          ↓
        </motion.div>
      </motion.div>
    </motion.section>
  );
}

/* ── What is Debugging ────────────────────────────────── */

function WhatIsDebugging() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section style={SECTION_PAD} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="01" label="DEFINITION" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          {/* Left */}
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <SectionTitle>What is{'\n'}Debugging?</SectionTitle>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3, duration: 0.6 }}
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#888',
                lineHeight: 1.9,
                marginBottom: 28,
              }}
            >
              Debugging is the process of{' '}
              <span style={{ color: Y }}>observing</span>,{' '}
              <span style={{ color: Y }}>analyzing</span>,{' '}
              <span style={{ color: Y }}>controlling</span>, and{' '}
              <span style={{ color: Y }}>understanding</span> how a program
              behaves during execution.
            </motion.p>

            {/* Four concept pills */}
            <motion.div
              variants={staggerParent}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
            >
              {['Observe', 'Analyze', 'Control', 'Understand'].map((word) => (
                <motion.div
                  key={word}
                  variants={fadeUp}
                  style={{
                    padding: '7px 16px',
                    border: `1px solid ${Y_BORDER}`,
                    borderRadius: 6,
                    color: Y,
                    fontFamily: FONT,
                    fontSize: 12,
                    background: Y_BG,
                    letterSpacing: '0.08em',
                  }}
                >
                  {word}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: animated "process" diagram */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <div
              style={{
                background: '#080808',
                border: `1px solid ${Y_BORDER}`,
                borderRadius: 12,
                padding: 28,
                boxShadow: `0 0 40px rgba(255,215,0,0.06)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  color: '#444',
                  letterSpacing: '0.15em',
                  marginBottom: 18,
                }}
              >
                PROGRAM EXECUTION LIFECYCLE
              </div>
              {[
                { icon: '▶', label: 'Program Starts', sub: 'Process loaded into memory' },
                { icon: '↓', label: '', sub: '', spacer: true },
                { icon: '⚙', label: 'Instructions Execute', sub: 'CPU processes operations' },
                { icon: '↓', label: '', sub: '', spacer: true },
                { icon: '🔍', label: 'Debugger Intervenes', sub: 'Execution pauses on demand', highlight: true },
                { icon: '↓', label: '', sub: '', spacer: true },
                { icon: '✓', label: 'Behavior Understood', sub: 'Engineer gains visibility' },
              ].map((item, i) =>
                item.spacer ? (
                  <div
                    key={i}
                    style={{
                      width: 1,
                      height: 20,
                      background: Y_BORDER,
                      margin: '2px auto',
                    }}
                  />
                ) : (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 16 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.4 + (i / 2) * 0.15 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: item.highlight ? Y_BG : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${item.highlight ? Y_BORDER : 'transparent'}`,
                      boxShadow: item.highlight ? `0 0 20px rgba(255,215,0,0.08)` : 'none',
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{item.icon}</span>
                    <div>
                      <div
                        style={{
                          color: item.highlight ? Y : '#CCC',
                          fontFamily: FONT,
                          fontSize: 13,
                          fontWeight: item.highlight ? 700 : 400,
                        }}
                      >
                        {item.label}
                      </div>
                      <div style={{ color: '#555', fontFamily: FONT, fontSize: 11 }}>{item.sub}</div>
                    </div>
                  </motion.div>
                )
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── What is a Debugger ───────────────────────────────── */

function DebuggerSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const gdbLines = [
    { text: 'gdb ./vulnerable_program', type: 'cmd' as const, delay: 180 },
    { text: '', type: 'blank' as const, delay: 50 },
    { text: 'GNU gdb (Ubuntu 12.1) 12.1', type: 'out' as const, delay: 80 },
    { text: 'Copyright (C) 2022 Free Software Foundation, Inc.', type: 'out' as const, delay: 60 },
    { text: 'Type "help" for help.', type: 'dim' as const, delay: 60 },
    { text: '', type: 'blank' as const, delay: 80 },
    { text: 'break main', type: 'gdb' as const, delay: 150 },
    { text: 'Breakpoint 1 at 0x401190: file main.c, line 12.', type: 'info' as const, delay: 80 },
    { text: '', type: 'blank' as const, delay: 60 },
    { text: 'run', type: 'gdb' as const, delay: 200 },
    { text: 'Starting program: ./vulnerable_program', type: 'out' as const, delay: 80 },
    { text: '', type: 'blank' as const, delay: 50 },
    { text: 'Breakpoint 1, main () at main.c:12', type: 'yellow' as const, delay: 80 },
    { text: '12        int x = 42;', type: 'info' as const, delay: 80 },
    { text: '', type: 'blank' as const, delay: 60 },
    { text: 'info registers', type: 'gdb' as const, delay: 180 },
    { text: 'eax            0x1         1', type: 'out' as const, delay: 60 },
    { text: 'ebp            0x7fffffffe580 0x7fffffffe580', type: 'out' as const, delay: 60 },
    { text: 'esp            0x7fffffffe560 0x7fffffffe560', type: 'out' as const, delay: 60 },
  ];

  return (
    <section style={SECTION_PAD} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="02" label="THE DEBUGGER" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'start' }}>
          {/* Left */}
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <SectionTitle>What is a{'\n'}Debugger?</SectionTitle>
            <p
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#888',
                lineHeight: 1.9,
                marginBottom: 28,
              }}
            >
              A debugger allows us to{' '}
              <span style={{ color: '#88AAFF' }}>pause software</span>,{' '}
              <span style={{ color: '#88AAFF' }}>inspect memory</span>,{' '}
              <span style={{ color: '#88AAFF' }}>inspect variables</span>,{' '}
              <span style={{ color: '#88AAFF' }}>inspect registers</span>, and{' '}
              <span style={{ color: '#88AAFF' }}>observe execution flow</span>{' '}
              in real time.
            </p>

            <motion.div
              variants={staggerParent}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              {[
                { label: 'Pause Software', icon: '⏸', color: '#FFD700' },
                { label: 'Inspect Memory', icon: '🧠', color: '#88AAFF' },
                { label: 'Inspect Variables', icon: '📋', color: '#88AAFF' },
                { label: 'Inspect Registers', icon: '⚙', color: '#FF88AA' },
                { label: 'Observe Execution Flow', icon: '🔎', color: '#88FFAA' },
              ].map((item) => (
                <motion.div
                  key={item.label}
                  variants={fadeLeft}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 16px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 8,
                  }}
                  whileHover={{ borderColor: Y_BORDER, background: Y_BG }}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span
                    style={{ fontFamily: FONT, fontSize: 13, color: item.color }}
                  >
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: terminal */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <TerminalWindow title="gdb — session" lines={gdbLines} minHeight={300} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── Why Debugging Exists ─────────────────────────────── */

function WhySection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const internals = [
    { label: 'Executes Instructions', icon: '⚡', desc: 'CPU processes machine-level operations sequentially' },
    { label: 'Allocates Memory', icon: '📦', desc: 'Stack & heap segments used to store data at runtime' },
    { label: 'Manipulates Data', icon: '🔄', desc: 'Variables, pointers, and structures changed in memory' },
    { label: 'Interacts with OS', icon: '🖥', desc: 'System calls interface with kernel services' },
  ];

  return (
    <section style={SECTION_PAD} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="03" label="THE REASON" />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{ textAlign: 'center', marginBottom: 56 }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontSize: 'clamp(14px, 2vw, 18px)',
              color: '#555',
              letterSpacing: '0.08em',
              marginBottom: 16,
            }}
          >
            The First Principle
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 'clamp(28px, 4.5vw, 58px)',
              fontWeight: 800,
              color: '#FFF',
              lineHeight: 1.2,
              marginBottom: 12,
            }}
          >
            Software is{' '}
            <span
              style={{
                color: Y,
                textShadow: `0 0 20px rgba(255,215,0,0.6)`,
                textDecoration: 'line-through',
                textDecorationColor: 'rgba(255,80,80,0.6)',
              }}
            >
              not magic.
            </span>
          </div>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={isInView ? { scaleX: 1 } : {}}
            transition={{ delay: 0.4, duration: 0.8 }}
            style={{
              width: 200,
              height: 2,
              background: `linear-gradient(to right, transparent, ${Y}, transparent)`,
              margin: '0 auto',
              transformOrigin: 'center',
            }}
          />
        </motion.div>

        {/* 4 internals grid */}
        <motion.div
          variants={staggerParent}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginBottom: 48,
          }}
        >
          {internals.map((item) => (
            <motion.div
              key={item.label}
              variants={fadeUp}
              style={{
                padding: '24px 20px',
                background: '#090909',
                border: `1px solid rgba(255,215,0,0.1)`,
                borderRadius: 10,
                textAlign: 'center',
              }}
              whileHover={{
                borderColor: Y_BORDER,
                background: Y_BG,
                y: -4,
                boxShadow: `0 8px 32px rgba(255,215,0,0.08)`,
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 12 }}>{item.icon}</div>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 13,
                  color: Y,
                  fontWeight: 700,
                  marginBottom: 8,
                  lineHeight: 1.3,
                }}
              >
                {item.label}
              </div>
              <div style={{ fontFamily: FONT, fontSize: 11, color: '#555', lineHeight: 1.6 }}>
                {item.desc}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Callout quote */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{
            padding: '28px 36px',
            background: Y_BG,
            border: `1px solid ${Y_BORDER}`,
            borderLeft: `4px solid ${Y}`,
            borderRadius: '0 10px 10px 0',
            boxShadow: `0 0 40px rgba(255,215,0,0.06)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontSize: 'clamp(14px, 1.8vw, 20px)',
              color: '#D0D0D0',
              lineHeight: 1.7,
              fontStyle: 'italic',
            }}
          >
            "Debugging allows engineers to{' '}
            <span style={{ color: Y, fontStyle: 'normal', fontWeight: 700 }}>
              observe that internal behavior.
            </span>
            "
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Meet GDB ─────────────────────────────────────────── */

function GDBIntroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  const gdbBannerLines = [
    { text: '╔═══════════════════════════════════════════════╗', type: 'yellow' as const, delay: 60 },
    { text: '║                                               ║', type: 'yellow' as const, delay: 30 },
    { text: '║   ██████╗ ██████╗ ██████╗                    ║', type: 'yellow' as const, delay: 30 },
    { text: '║  ██╔════╝ ██╔══██╗██╔══██╗                   ║', type: 'yellow' as const, delay: 30 },
    { text: '║  ██║  ███╗██║  ██║██████╔╝                   ║', type: 'yellow' as const, delay: 30 },
    { text: '║  ██║   ██║██║  ██║██╔══██╗                   ║', type: 'yellow' as const, delay: 30 },
    { text: '║  ╚██████╔╝██████╔╝██████╔╝                   ║', type: 'yellow' as const, delay: 30 },
    { text: '║   ╚═════╝ ╚═════╝ ╚═════╝                    ║', type: 'yellow' as const, delay: 30 },
    { text: '║                                               ║', type: 'yellow' as const, delay: 30 },
    { text: '║  GNU Debugger — The Standard for Low-Level    ║', type: 'out' as const, delay: 40 },
    { text: '║  Systems Debugging Since 1986                 ║', type: 'out' as const, delay: 40 },
    { text: '║                                               ║', type: 'yellow' as const, delay: 30 },
    { text: '╚═══════════════════════════════════════════════╝', type: 'yellow' as const, delay: 60 },
    { text: '', type: 'blank' as const, delay: 80 },
    { text: 'GNU gdb (Ubuntu) 12.1 loaded.', type: 'info' as const, delay: 80 },
    { text: 'Type "help" to list commands.', type: 'dim' as const, delay: 70 },
  ];

  return (
    <section style={{ ...SECTION_PAD, background: 'rgba(255,215,0,0.015)' }} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="04" label="THE TOOL" />

        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}
        >
          {/* Left: terminal */}
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <TerminalWindow title="gdb — gnu debugger" lines={gdbBannerLines} minHeight={280} />
          </motion.div>

          {/* Right: description */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: '#555',
                letterSpacing: '0.2em',
                marginBottom: 12,
              }}
            >
              MEET
            </div>
            <SectionTitle>GDB</SectionTitle>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 'clamp(16px, 2vw, 22px)',
                color: '#888',
                marginBottom: 20,
                fontStyle: 'italic',
              }}
            >
              GNU Debugger
            </div>
            <p
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#888',
                lineHeight: 1.9,
                marginBottom: 24,
              }}
            >
              GDB stands for{' '}
              <span style={{ color: Y }}>GNU Debugger</span>. It is one of the
              most powerful debugging tools used in systems programming,
              low-level computing, reverse engineering, and cybersecurity
              research.
            </p>

            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[
                'Systems Programming',
                'Low-Level Computing',
                'Reverse Engineering',
                'Cybersecurity',
                'C / C++',
                'Assembly',
              ].map((tag) => (
                <div
                  key={tag}
                  style={{
                    padding: '5px 12px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 20,
                    fontFamily: FONT,
                    fontSize: 11,
                    color: '#666',
                  }}
                >
                  {tag}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── GDB Capabilities ─────────────────────────────────── */

function GDBCapabilitiesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section style={SECTION_PAD} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="05" label="CAPABILITIES" />

        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 60, alignItems: 'start' }}
        >
          {/* Left */}
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <SectionTitle>
              What GDB{'\n'}
              <span style={{ color: '#FFF' }}>Can Do</span>
            </SectionTitle>
            <p
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#888',
                lineHeight: 1.9,
                marginBottom: 28,
              }}
            >
              GDB gives you complete, surgical control over a running program.
              Every aspect of execution is observable and manipulable.
            </p>

            {/* Animated SVG execution flow */}
            <div
              style={{
                background: '#080808',
                border: `1px solid ${Y_BORDER}`,
                borderRadius: 10,
                padding: 20,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 10,
                  color: '#444',
                  letterSpacing: '0.15em',
                  marginBottom: 14,
                }}
              >
                EXECUTION FLOW CONTROL
              </div>
              <svg width="100%" height="120" viewBox="0 0 300 120">
                {/* Track line */}
                <motion.line
                  x1="30" y1="60" x2="270" y2="60"
                  stroke="rgba(255,215,0,0.15)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0 }}
                  animate={isInView ? { pathLength: 1 } : {}}
                  transition={{ delay: 0.5, duration: 1.0 }}
                />
                {/* Nodes */}
                {[30, 90, 150, 210, 270].map((x, i) => (
                  <motion.g key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 0.6 + i * 0.15 }}
                  >
                    <circle cx={x} cy="60" r="12" fill="#111" stroke={i === 2 ? '#FF4444' : Y_BORDER} strokeWidth={i === 2 ? 2 : 1} />
                    {i === 2 ? (
                      <>
                        <circle cx={x} cy="60" r="5" fill="#FF4444" />
                        <motion.circle cx={x} cy="60" r="10" fill="none" stroke="#FF4444" strokeWidth="1"
                          animate={{ r: [10, 18, 10], opacity: [0.8, 0, 0.8] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        />
                      </>
                    ) : (
                      <circle cx={x} cy="60" r="4" fill={Y_DIM} />
                    )}
                    <text x={x} y="90" textAnchor="middle" fill="#444" fontSize="8" fontFamily={FONT}>
                      {['start', 'call', 'BREAK', 'jmp', 'ret'][i]}
                    </text>
                  </motion.g>
                ))}
                {/* Moving execution arrow */}
                <motion.circle
                  cx="30" cy="60" r="5"
                  fill={Y}
                  style={{ filter: 'drop-shadow(0 0 6px #FFD700)' }}
                  animate={isInView ? { cx: [30, 90, 150, 150] } : { cx: 30 }}
                  transition={{ delay: 1.2, duration: 1.8, ease: 'easeInOut', times: [0, 0.3, 0.7, 1] }}
                />
              </svg>
            </div>
          </motion.div>

          {/* Right: GDB tree */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <GDBTree />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── How Debugging Works ──────────────────────────────── */

function HowItWorksSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section style={{ ...SECTION_PAD, background: 'rgba(0,0,0,0.4)' }} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="06" label="THE MECHANISM" />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{ textAlign: 'center', marginBottom: 56 }}
        >
          <SectionTitle>How Debugging Works</SectionTitle>
          <p
            style={{
              fontFamily: FONT,
              fontSize: 14,
              color: '#666',
              maxWidth: 560,
              margin: '0 auto',
              lineHeight: 1.9,
            }}
          >
            Normally programs execute continuously. A debugger{' '}
            <span style={{ color: Y }}>interrupts execution</span> and gives us
            visibility and control over the running process.
          </p>
        </motion.div>

        {/* Two-column: Normal vs Debugged */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>
          {/* Normal execution */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3 }}
            style={{
              padding: 28,
              background: '#080808',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 12,
            }}
          >
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: '#555',
                letterSpacing: '0.15em',
                marginBottom: 20,
              }}
            >
              WITHOUT DEBUGGER
            </div>
            <div style={{ fontFamily: FONT, fontSize: 12 }}>
              {['instruction_1()', 'instruction_2()', 'instruction_3()', 'instruction_4()', 'instruction_5()'].map(
                (line, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : {}}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 6,
                      color: '#888',
                    }}
                  >
                    <motion.div
                      animate={isInView ? { x: [0, 200], opacity: [1, 1, 0] } : {}}
                      transition={{ delay: 0.7 + i * 0.12, duration: 0.4 }}
                      style={{ color: '#00FF41', fontSize: 12 }}
                    >
                      →
                    </motion.div>
                    <span>{line}</span>
                  </motion.div>
                )
              )}
              <motion.div
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ delay: 1.6 }}
                style={{ marginTop: 14, color: '#555', fontSize: 11 }}
              >
                ✓ Program completes — no visibility
              </motion.div>
            </div>
          </motion.div>

          {/* With debugger */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3 }}
            style={{
              padding: 28,
              background: Y_BG,
              border: `1px solid ${Y_BORDER}`,
              borderRadius: 12,
              boxShadow: `0 0 30px rgba(255,215,0,0.05)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: Y_DIM,
                letterSpacing: '0.15em',
                marginBottom: 20,
              }}
            >
              WITH DEBUGGER
            </div>
            <div style={{ fontFamily: FONT, fontSize: 12 }}>
              {[
                { line: 'instruction_1()', state: 'done' },
                { line: 'instruction_2()', state: 'done' },
                { line: 'instruction_3()', state: 'break', note: '← BREAKPOINT' },
                { line: 'instruction_4()', state: 'paused' },
                { line: 'instruction_5()', state: 'paused' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={isInView ? { opacity: 1 } : {}}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 6,
                    padding: '4px 8px',
                    borderRadius: 4,
                    background: item.state === 'break' ? 'rgba(255,68,68,0.1)' : 'transparent',
                    border: item.state === 'break' ? '1px solid rgba(255,68,68,0.2)' : '1px solid transparent',
                  }}
                >
                  {item.state === 'done' ? (
                    <span style={{ color: '#00FF41', fontSize: 10 }}>✓</span>
                  ) : item.state === 'break' ? (
                    <motion.span
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ repeat: Infinity, duration: 0.9 }}
                      style={{ color: '#FF4444' }}
                    >
                      ◉
                    </motion.span>
                  ) : (
                    <span style={{ color: '#333', fontSize: 10 }}>○</span>
                  )}
                  <span
                    style={{
                      color:
                        item.state === 'break' ? '#FF8888' : item.state === 'done' ? '#666' : '#444',
                    }}
                  >
                    {item.line}
                  </span>
                  {item.note && (
                    <span style={{ color: '#FF4444', fontSize: 10, marginLeft: 'auto' }}>
                      {item.note}
                    </span>
                  )}
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ delay: 1.6 }}
                style={{
                  marginTop: 14,
                  color: Y,
                  fontSize: 11,
                  padding: '6px 10px',
                  background: 'rgba(255,215,0,0.05)',
                  borderRadius: 4,
                }}
              >
                ⏸ Paused — full visibility gained
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* How debuggers control software — explanation */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          transition={{ delay: 0.6 }}
          style={{
            padding: '24px 32px',
            background: '#090909',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 12,
            fontFamily: FONT,
            fontSize: 13,
            color: '#666',
            lineHeight: 1.8,
            textAlign: 'center',
          }}
        >
          How debuggers control software execution:{' '}
          <span style={{ color: '#888' }}>
            The OS provides a{' '}
            <span style={{ color: Y }}>ptrace</span> system call, which allows
            one process to observe and control another — pausing, reading
            memory, and single-stepping through instructions.
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Debug Cycle Section ──────────────────────────────── */

function DebugCycleSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section style={SECTION_PAD} ref={ref}>
      <div className="max-w-5xl mx-auto px-6">
        <SectionLabel n="07" label="THE CYCLE" />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{ textAlign: 'center', marginBottom: 52 }}
        >
          <SectionTitle>The Debug Cycle</SectionTitle>
          <p
            style={{
              fontFamily: FONT,
              fontSize: 14,
              color: '#666',
              maxWidth: 520,
              margin: '0 auto',
              lineHeight: 1.9,
            }}
          >
            This is the fundamental cycle of debugging. Click each stage to
            explore what happens inside the running process.
          </p>
        </motion.div>

        {/* Cycle flow arrows */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.4 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12,
            marginBottom: 40,
            flexWrap: 'wrap',
          }}
        >
          {['BREAKPOINT', 'PAUSE', 'INSPECT', 'CONTINUE'].map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  padding: '6px 14px',
                  border: `1px solid rgba(255,215,0,0.2)`,
                  borderRadius: 20,
                  fontFamily: FONT,
                  fontSize: 11,
                  color: Y_DIM,
                  letterSpacing: '0.08em',
                }}
              >
                {s}
              </div>
              {i < 3 && (
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.3 }}
                  style={{ color: Y_DIM, fontSize: 14 }}
                >
                  →
                </motion.div>
              )}
            </div>
          ))}
        </motion.div>

        {/* Interactive Debug Cycle Viz */}
        <DebugCycleViz />
      </div>
    </section>
  );
}

/* ── Inspect Deeply section ──────────────────────────── */

function InspectSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  const inspectItems = [
    { label: 'Memory', icon: '🧠', color: '#88AAFF', sub: 'Raw bytes at any address' },
    { label: 'Variables', icon: '📋', color: '#88FFAA', sub: 'Values at any scope level' },
    { label: 'Registers', icon: '⚙', color: '#FF88AA', sub: 'CPU register contents' },
    { label: 'Stack Frames', icon: '📚', color: '#FFAA88', sub: 'Full call stack & locals' },
    { label: 'Addresses', icon: '📍', color: '#AA88FF', sub: 'Pointer targets & mappings' },
    { label: 'Execution Flow', icon: '🔀', color: '#88FFFF', sub: 'Branch paths & history' },
  ];

  return (
    <section style={{ ...SECTION_PAD, background: 'rgba(136,170,255,0.02)' }} ref={ref}>
      <div className="max-w-6xl mx-auto px-6">
        <SectionLabel n="08" label="THE INSPECT PHASE" />

        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}
        >
          <motion.div
            variants={fadeLeft}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <SectionTitle>
              <span style={{ color: '#FFF' }}>Once Paused...</span>
              {'\n'}
              <span style={{ fontSize: '0.7em', color: '#88AAFF' }}>Everything is Visible</span>
            </SectionTitle>

            <p
              style={{
                fontFamily: FONT,
                fontSize: 14,
                color: '#888',
                lineHeight: 1.9,
                marginBottom: 28,
              }}
            >
              Once execution pauses, the internal state of the program becomes
              visible. Normally software hides all this internally.{' '}
              <span style={{ color: '#88AAFF' }}>A debugger exposes it.</span>
            </p>

            <motion.div
              variants={staggerParent}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              {inspectItems.map((item) => (
                <motion.div
                  key={item.label}
                  variants={fadeUp}
                  style={{
                    padding: '14px 16px',
                    background: '#080808',
                    border: `1px solid ${item.color}22`,
                    borderRadius: 8,
                  }}
                  whileHover={{ borderColor: `${item.color}55`, background: `${item.color}08` }}
                >
                  <div style={{ fontSize: 20, marginBottom: 6 }}>{item.icon}</div>
                  <div
                    style={{ fontFamily: FONT, fontSize: 13, color: item.color, fontWeight: 700 }}
                  >
                    {item.label}
                  </div>
                  <div style={{ fontFamily: FONT, fontSize: 10, color: '#555', marginTop: 3 }}>
                    {item.sub}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: memory dump visualization */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <TerminalWindow
              title="gdb — inspect phase"
              startDelay={400}
              lines={[
                { text: 'x/20x $esp', type: 'gdb', delay: 200 },
                { text: '0x7fffffffe550: 0x00000001 0x00000000 0x00000042 0x00000000', type: 'out', delay: 60 },
                { text: '0x7fffffffe560: 0x7fffffffe5a0 0x00000000 0x004011b8 0x00000000', type: 'out', delay: 60 },
                { text: '0x7fffffffe570: 0x00000000 0x00000000 0x00000000 0x00000001', type: 'out', delay: 60 },
                { text: '', type: 'blank', delay: 60 },
                { text: 'info locals', type: 'gdb', delay: 200 },
                { text: 'x = 42', type: 'yellow', delay: 80 },
                { text: 'y = 0', type: 'out', delay: 60 },
                { text: 'ptr = 0x7fffffffe550', type: 'out', delay: 60 },
                { text: '', type: 'blank', delay: 60 },
                { text: 'info registers eax ebx ecx edx', type: 'gdb', delay: 200 },
                { text: 'eax   0x2a   42', type: 'yellow', delay: 60 },
                { text: 'ebx   0x0    0', type: 'out', delay: 60 },
                { text: 'ecx   0x1    1', type: 'out', delay: 60 },
                { text: 'edx   0x7fffffffe550   140737488348496', type: 'out', delay: 60 },
                { text: '', type: 'blank', delay: 60 },
                { text: 'backtrace', type: 'gdb', delay: 180 },
                { text: '#0  process_data () at main.c:25', type: 'info', delay: 60 },
                { text: '#1  main () at main.c:12', type: 'info', delay: 60 },
              ]}
              minHeight={360}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ── Final Note ───────────────────────────────────────── */

function FinalNote() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section style={{ ...SECTION_PAD, minHeight: '60vh', display: 'flex', alignItems: 'center' }} ref={ref}>
      <div className="max-w-4xl mx-auto px-6 w-full">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          style={{
            padding: '48px 52px',
            background: 'rgba(255,215,0,0.04)',
            border: `2px solid rgba(255,215,0,0.2)`,
            borderRadius: 16,
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 0 80px rgba(255,215,0,0.06)',
          }}
        >
          {/* Corner decoration */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 120,
              height: 120,
              background: 'radial-gradient(circle at top right, rgba(255,215,0,0.08), transparent)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              fontFamily: FONT,
              fontSize: 11,
              color: Y_DIM,
              letterSpacing: '0.2em',
              marginBottom: 16,
            }}
          >
            …NOTE…
          </div>

          <div
            style={{
              fontFamily: FONT,
              fontSize: 'clamp(22px, 3.5vw, 42px)',
              fontWeight: 800,
              color: Y,
              lineHeight: 1.25,
              marginBottom: 24,
              textShadow: `0 0 30px rgba(255,215,0,0.4)`,
            }}
          >
            Debugging gives us{'\n'}
            <span style={{ color: '#FFF' }}>visibility</span> into software behavior.
          </div>

          <div
            style={{
              width: 60,
              height: 2,
              background: Y,
              marginBottom: 24,
              boxShadow: `0 0 10px rgba(255,215,0,0.6)`,
            }}
          />

          <p
            style={{
              fontFamily: FONT,
              fontSize: 14,
              color: '#888',
              lineHeight: 1.9,
              maxWidth: 520,
              marginBottom: 28,
            }}
          >
            Exploit development begins when we start{' '}
            <span style={{ color: '#FF8888' }}>manipulating</span> that behavior.
            The same tools that help engineers understand programs are what
            security researchers use to discover and leverage vulnerabilities.
          </p>

          {/* Two-column contrast */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div
              style={{
                padding: '18px 20px',
                background: 'rgba(255,215,0,0.05)',
                border: `1px solid ${Y_BORDER}`,
                borderRadius: 10,
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 12, color: Y, fontWeight: 700, marginBottom: 8 }}>
                DEBUGGING
              </div>
              <div style={{ fontFamily: FONT, fontSize: 12, color: '#888', lineHeight: 1.7 }}>
                Observe → Analyze → Understand → Fix
              </div>
            </div>
            <div
              style={{
                padding: '18px 20px',
                background: 'rgba(255,80,80,0.04)',
                border: `1px solid rgba(255,80,80,0.2)`,
                borderRadius: 10,
              }}
            >
              <div
                style={{ fontFamily: FONT, fontSize: 12, color: '#FF6666', fontWeight: 700, marginBottom: 8 }}
              >
                EXPLOIT DEVELOPMENT
              </div>
              <div style={{ fontFamily: FONT, fontSize: 12, color: '#888', lineHeight: 1.7 }}>
                Observe → Analyze → Manipulate → Control
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
          style={{
            textAlign: 'center',
            marginTop: 48,
            fontFamily: FONT,
            fontSize: 11,
            color: '#333',
            letterSpacing: '0.15em',
          }}
        >
          END OF MODULE · DEBUGGING &amp; THE DEBUGGER
        </motion.div>
      </div>
    </section>
  );
}

/* ── Scroll progress bar ─────────────────────────────── */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: 3,
        background: `linear-gradient(to right, ${Y}, rgba(255,150,0,0.8))`,
        boxShadow: `0 0 10px rgba(255,215,0,0.6)`,
        transformOrigin: 'left',
        scaleX: scrollYProgress,
        zIndex: 100,
        right: 0,
      }}
    />
  );
}

/* ── Section nav dots ────────────────────────────────── */

function NavDots() {
  const sections = ['HERO', 'DEBUG', 'DEBUGGER', 'WHY', 'GDB', 'CAPS', 'HOW', 'CYCLE', 'INSPECT', 'NOTE'];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const handler = () => {
      const idx = Math.floor((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * sections.length);
      setActive(Math.min(idx, sections.length - 1));
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        right: 24,
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        zIndex: 50,
      }}
    >
      {sections.map((s, i) => (
        <div
          key={i}
          title={s}
          style={{
            width: i === active ? 10 : 6,
            height: i === active ? 10 : 6,
            borderRadius: '50%',
            background: i === active ? Y : 'rgba(255,215,0,0.2)',
            boxShadow: i === active ? `0 0 8px rgba(255,215,0,0.6)` : 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        />
      ))}
    </div>
  );
}

/* ── Main App ─────────────────────────────────────────── */

export default function App() {
  const [debuggerOpen, setDebuggerOpen] = useState(false);
  return (
    <div
      style={{
        background: '#050505',
        minHeight: '100vh',
        color: '#fff',
        fontFamily: FONT,
        overflowX: 'hidden',
      }}
    >
      <ParticleField />
      <ScrollProgress />
      <NavDots />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <HeroSection onOpenDebugger={() => setDebuggerOpen(true)} />
        <WhatIsDebugging />
        <DebuggerSection />
        <WhySection />
        <GDBIntroSection />
        <GDBCapabilitiesSection />
        <HowItWorksSection />
        <DebugCycleSection />
        <InspectSection />
        <FinalNote />
      </div>

      <DebuggerSim open={debuggerOpen} onClose={() => setDebuggerOpen(false)} />
    </div>
  );
}
