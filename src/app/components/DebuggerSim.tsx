import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const FONT = "'JetBrains Mono', monospace";
const Y = '#FFD700';
const Y_DIM = 'rgba(255,215,0,0.55)';
const Y_BORDER = 'rgba(255,215,0,0.2)';

interface Instruction {
  addr: string;
  line: number;
  fn: 'main' | 'calc';
  text: string;
  op:
    | 'noop'
    | 'setLocal'
    | 'call'
    | 'addLocalToReg'
    | 'cmpRegImm'
    | 'jle'
    | 'jmp'
    | 'leave'
    | 'ret'
    | 'setRegFromLocal'
    | 'imulReg'
    | 'popRbp'
    | 'pushRbp'
    | 'setRbpToRsp'
    | 'addRsp';
  name?: string;
  value?: number;
  reg?: keyof Registers;
  targetIndex?: number;
  targetFn?: 'calc';
}

interface Registers {
  rip: number;
  rax: number;
  rbx: number;
  rcx: number;
  rdx: number;
  rsp: number;
  rbp: number;
}

interface Frame {
  name: 'main' | 'calc';
  locals: Record<string, number>;
  returnPc: number | null;
  base: number;
}

interface DebuggerState {
  pc: number;
  regs: Registers;
  frames: Frame[];
  flags: { le: boolean };
  running: boolean;
  breakpoints: number[];
  lastBreak: number | null;
  skipBreakAt: number | null;
  console: string[];
}

const PROGRAM: Instruction[] = [
  { addr: '0x401000', line: 1, fn: 'main', text: 'push rbp', op: 'pushRbp' },
  { addr: '0x401001', line: 2, fn: 'main', text: 'mov rbp, rsp', op: 'setRbpToRsp' },
  { addr: '0x401004', line: 3, fn: 'main', text: 'sub rsp, 0x20', op: 'addRsp', value: -0x20 },
  { addr: '0x401008', line: 4, fn: 'main', text: 'mov DWORD PTR [rbp-0x4], 3', op: 'setLocal', name: 'x', value: 3 },
  { addr: '0x40100f', line: 5, fn: 'main', text: 'call calc', op: 'call', targetFn: 'calc' },
  { addr: '0x401014', line: 6, fn: 'main', text: 'add eax, DWORD PTR [rbp-0x4]', op: 'addLocalToReg', name: 'x', reg: 'rax' },
  { addr: '0x401018', line: 7, fn: 'main', text: 'cmp eax, 10', op: 'cmpRegImm', reg: 'rax', value: 10 },
  { addr: '0x40101b', line: 8, fn: 'main', text: 'jle 0x401023', op: 'jle', targetIndex: 10 },
  { addr: '0x40101d', line: 9, fn: 'main', text: 'mov DWORD PTR [rbp-0x8], 1', op: 'setLocal', name: 'flag', value: 1 },
  { addr: '0x401020', line: 10, fn: 'main', text: 'jmp 0x401026', op: 'jmp', targetIndex: 11 },
  { addr: '0x401023', line: 11, fn: 'main', text: 'mov DWORD PTR [rbp-0x8], 0', op: 'setLocal', name: 'flag', value: 0 },
  { addr: '0x401026', line: 12, fn: 'main', text: 'leave', op: 'leave' },
  { addr: '0x401027', line: 13, fn: 'main', text: 'ret', op: 'ret' },
  { addr: '0x401100', line: 1, fn: 'calc', text: 'push rbp', op: 'pushRbp' },
  { addr: '0x401101', line: 2, fn: 'calc', text: 'mov rbp, rsp', op: 'setRbpToRsp' },
  { addr: '0x401104', line: 3, fn: 'calc', text: 'mov eax, DWORD PTR [rbp+0x8]', op: 'setRegFromLocal', reg: 'rax', name: 'n' },
  { addr: '0x401108', line: 4, fn: 'calc', text: 'imul eax, eax', op: 'imulReg', reg: 'rax' },
  { addr: '0x40110c', line: 5, fn: 'calc', text: 'pop rbp', op: 'popRbp' },
  { addr: '0x40110d', line: 6, fn: 'calc', text: 'ret', op: 'ret' },
];

const MAIN_ENTRY = 0;
const CALC_ENTRY = 13;

function toHex(n: number, pad = 8) {
  return `0x${n.toString(16).padStart(pad, '0')}`;
}

function buildInitialState(): DebuggerState {
  return {
    pc: MAIN_ENTRY,
    regs: {
      rip: 0x401000,
      rax: 0,
      rbx: 0,
      rcx: 0,
      rdx: 0,
      rsp: 0x7fffffffe580,
      rbp: 0x7fffffffe580,
    },
    frames: [
      {
        name: 'main',
        locals: { x: 0, flag: 0 },
        returnPc: null,
        base: 0x7fffffffe580,
      },
    ],
    flags: { le: false },
    running: false,
    breakpoints: [],
    lastBreak: null,
    skipBreakAt: null,
    console: ['(gdb) ready. type "help"'],
  };
}

function updateRip(regs: Registers, pc: number) {
  const instr = PROGRAM[pc];
  return { ...regs, rip: instr ? parseInt(instr.addr, 16) : regs.rip };
}

function executeStep(state: DebuggerState, mode: 'into' | 'over'): DebuggerState {
  const instr = PROGRAM[state.pc];
  if (!instr) return state;

  let nextPc = state.pc + 1;
  const regs = { ...state.regs };
  const frames = state.frames.map((f) => ({ ...f, locals: { ...f.locals } }));
  const flags = { ...state.flags };
  const frame = frames[frames.length - 1];

  const calcQuick = () => {
    const base = frames[0].locals.x ?? 0;
    regs.rax = base * base;
  };

  switch (instr.op) {
    case 'pushRbp':
      regs.rsp -= 0x8;
      break;
    case 'popRbp':
      regs.rsp += 0x8;
      break;
    case 'setRbpToRsp':
      regs.rbp = regs.rsp;
      break;
    case 'addRsp':
      regs.rsp += instr.value ?? 0;
      break;
    case 'setLocal':
      if (instr.name) frame.locals[instr.name] = instr.value ?? 0;
      break;
    case 'call':
      if (mode === 'over') {
        calcQuick();
        break;
      }
      frames.push({
        name: 'calc',
        locals: { n: frames[0].locals.x ?? 0, result: 0 },
        returnPc: nextPc,
        base: regs.rsp - 0x20,
      });
      regs.rsp -= 0x20;
      regs.rbp = regs.rsp;
      nextPc = CALC_ENTRY;
      break;
    case 'setRegFromLocal':
      if (instr.reg && instr.name) {
        regs[instr.reg] = frame.locals[instr.name] ?? 0;
      }
      break;
    case 'imulReg':
      if (instr.reg) {
        const val = regs[instr.reg];
        regs[instr.reg] = val * val;
        frame.locals.result = regs[instr.reg];
      }
      break;
    case 'addLocalToReg':
      if (instr.reg && instr.name) {
        regs[instr.reg] += frame.locals[instr.name] ?? 0;
      }
      break;
    case 'cmpRegImm':
      if (instr.reg) {
        flags.le = regs[instr.reg] <= (instr.value ?? 0);
      }
      break;
    case 'jle':
      if (flags.le && instr.targetIndex !== undefined) {
        nextPc = instr.targetIndex;
      }
      break;
    case 'jmp':
      if (instr.targetIndex !== undefined) {
        nextPc = instr.targetIndex;
      }
      break;
    case 'leave':
      regs.rsp = regs.rbp;
      break;
    case 'ret':
      if (frames.length > 1) {
        const done = frames.pop();
        regs.rsp += 0x20;
        const parent = frames[frames.length - 1];
        regs.rbp = parent.base;
        regs.rax = done?.locals.result ?? regs.rax;
        nextPc = done?.returnPc ?? nextPc;
      } else {
        nextPc = PROGRAM.length;
      }
      break;
    case 'noop':
    default:
      break;
  }

  return {
    ...state,
    pc: nextPc,
    regs: updateRip(regs, nextPc),
    frames,
    flags,
    lastBreak: null,
  };
}

function executeStepOut(state: DebuggerState): DebuggerState {
  if (state.frames.length <= 1) {
    return executeStep(state, 'into');
  }
  let next: DebuggerState = { ...state, lastBreak: null };
  let safety = 0;
  while (next.frames.length > 1 && safety < 64) {
    next = executeStep(next, 'into');
    safety += 1;
  }
  return next;
}

function formatRegisters(regs: Registers) {
  return [
    `rax ${toHex(regs.rax)}  rbx ${toHex(regs.rbx)}`,
    `rcx ${toHex(regs.rcx)}  rdx ${toHex(regs.rdx)}`,
    `rsp ${toHex(regs.rsp)}  rbp ${toHex(regs.rbp)}`,
    `rip ${toHex(regs.rip)}`,
  ];
}

function formatLocals(frame: Frame) {
  return Object.entries(frame.locals).map(([k, v]) => `${k} = ${v}`);
}

function formatBacktrace(frames: Frame[]) {
  return frames
    .slice()
    .reverse()
    .map((f, i) => `#${i} ${f.name}()`);
}

function formatMemory(frames: Frame[], regs: Registers) {
  const base = 0x7fffffffe540;
  const frame = frames[frames.length - 1];
  const words = [
    frame.locals.x ?? 0,
    frame.locals.flag ?? 0,
    regs.rax,
    regs.rbx,
    regs.rcx,
    regs.rdx,
    frames.length,
    regs.rip & 0xff,
  ];
  const line1 = `${toHex(base)}: ${words.slice(0, 4).map((v) => toHex(v, 8)).join(' ')}`;
  const line2 = `${toHex(base + 0x10)}: ${words.slice(4, 8).map((v) => toHex(v, 8)).join(' ')}`;
  const heapBase = 0x601000;
  const heap = [0xdeadbeef, 0x0, 0xc0ffee, 0x7a];
  const line3 = `${toHex(heapBase)}: ${heap.map((v) => toHex(v, 8)).join(' ')}`;
  return [line1, line2, line3];
}

interface DebuggerSimProps {
  open: boolean;
  onClose: () => void;
}

export function DebuggerSim({ open, onClose }: DebuggerSimProps) {
  const [state, setState] = useState<DebuggerState>(() => buildInitialState());
  const [command, setCommand] = useState('');
  const consoleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setState(buildInitialState());
      setCommand('');
    }
  }, [open]);

  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.pc >= PROGRAM.length) {
          return { ...prev, running: false, console: [...prev.console, 'Program exited.'] };
        }
        const shouldBreak =
          prev.breakpoints.includes(prev.pc) &&
          prev.lastBreak !== prev.pc &&
          prev.skipBreakAt !== prev.pc;
        if (shouldBreak) {
          return {
            ...prev,
            running: false,
            lastBreak: prev.pc,
            console: [...prev.console, `Breakpoint hit at ${PROGRAM[prev.pc].addr}`],
          };
        }
        const next = executeStep({ ...prev, skipBreakAt: null }, 'into');
        if (next.pc >= PROGRAM.length) {
          return { ...next, running: false, console: [...next.console, 'Program exited.'] };
        }
        return next;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [state.running]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [state.console]);

  const programView = useMemo(() => PROGRAM, []);

  const toggleBreakpoint = (pc: number) => {
    setState((prev) => {
      const has = prev.breakpoints.includes(pc);
      const next = has ? prev.breakpoints.filter((p) => p !== pc) : [...prev.breakpoints, pc];
      return { ...prev, breakpoints: next };
    });
  };

  const pushConsole = (lines: string[]) => {
    setState((prev) => ({ ...prev, console: [...prev.console, ...lines] }));
  };

  const startRunning = () => {
    setState((prev) => {
      const skip = prev.breakpoints.includes(prev.pc) ? prev.pc : null;
      return { ...prev, running: true, skipBreakAt: skip, lastBreak: null };
    });
  };

  const stepInto = () => setState((prev) => executeStep({ ...prev, running: false }, 'into'));
  const stepOver = () => setState((prev) => executeStep({ ...prev, running: false }, 'over'));
  const stepOut = () => setState((prev) => executeStepOut({ ...prev, running: false }));

  const reset = () => setState(buildInitialState());

  const handleCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    pushConsole([`(gdb) ${cmd}`]);
    const [head, arg] = cmd.split(/\s+/);
    const lower = head.toLowerCase();

    if (lower === 'help') {
      pushConsole([
        'Commands: run, continue(c), next(n), step(s), finish, break(b) <line|addr>, delete <line|addr>,',
        'info registers, info locals, backtrace(bt), x/8x $sp, x/8x $heap',
      ]);
      return;
    }

    if (lower === 'run') {
      setState({ ...buildInitialState(), running: true });
      return;
    }

    if (lower === 'continue' || lower === 'c') {
      startRunning();
      return;
    }

    if (lower === 'next' || lower === 'n') {
      stepOver();
      return;
    }

    if (lower === 'step' || lower === 's' || lower === 'si') {
      stepInto();
      return;
    }

    if (lower === 'finish') {
      stepOut();
      return;
    }

    if (lower === 'info' && arg === 'registers') {
      pushConsole(formatRegisters(state.regs));
      return;
    }

    if (lower === 'info' && arg === 'locals') {
      const frame = state.frames[state.frames.length - 1];
      pushConsole(formatLocals(frame));
      return;
    }

    if (lower === 'backtrace' || lower === 'bt') {
      pushConsole(formatBacktrace(state.frames));
      return;
    }

    if (lower.startsWith('x/')) {
      pushConsole(formatMemory(state.frames, state.regs));
      return;
    }

    if (lower === 'break' || lower === 'b') {
      const target = arg ?? '';
      const pc = parseBreakpoint(target);
      if (pc !== null) {
        toggleBreakpoint(pc);
        pushConsole([`Breakpoint set at ${PROGRAM[pc].addr}`]);
      } else {
        pushConsole(['Invalid breakpoint. Use line number or address.']);
      }
      return;
    }

    if (lower === 'delete' || lower === 'clear') {
      const target = arg ?? '';
      const pc = parseBreakpoint(target);
      if (pc !== null) {
        toggleBreakpoint(pc);
        pushConsole([`Breakpoint cleared at ${PROGRAM[pc].addr}`]);
      } else {
        pushConsole(['Invalid breakpoint. Use line number or address.']);
      }
      return;
    }

    pushConsole([`Unknown command: ${cmd}`]);
  };

  const parseBreakpoint = (token: string): number | null => {
    if (!token) return null;
    const clean = token.replace('*', '').toLowerCase();
    const addrMatch = clean.startsWith('0x') ? clean : '';
    if (addrMatch) {
      const idx = programView.findIndex((i) => i.addr.toLowerCase() === addrMatch);
      return idx >= 0 ? idx : null;
    }
    const line = Number(clean);
    if (Number.isFinite(line)) {
      const idx = programView.findIndex((i) => i.line === line && i.fn === 'main');
      return idx >= 0 ? idx : null;
    }
    return null;
  };

  const currentInstr = programView[state.pc];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(6px)',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              width: 'min(1200px, 96vw)',
              height: 'min(720px, 90vh)',
              background: '#0a0a0a',
              borderRadius: 16,
              border: `1px solid ${Y_BORDER}`,
              boxShadow: '0 0 80px rgba(255,215,0,0.12)',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: `1px solid ${Y_BORDER}`,
                background: '#0e0e0e',
                fontFamily: FONT,
                color: '#777',
                letterSpacing: '0.08em',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['#FF5F57', '#FEBC2E', '#28C840'] as const).map((c, i) => (
                    <div
                      key={i}
                      style={{ width: 12, height: 12, borderRadius: '50%', background: c, opacity: 0.85 }}
                    />
                  ))}
                </div>
                DEBUGGER SIMULATOR
              </div>
              <button
                onClick={onClose}
                style={{
                  border: `1px solid ${Y_BORDER}`,
                  background: 'transparent',
                  color: '#888',
                  fontFamily: FONT,
                  padding: '6px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                CLOSE
              </button>
            </div>

            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 14, padding: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    flex: 1,
                    border: `1px solid ${Y_BORDER}`,
                    borderRadius: 12,
                    background: '#070707',
                    padding: 12,
                    overflow: 'auto',
                    fontFamily: FONT,
                    fontSize: 12,
                  }}
                >
                  <div style={{ color: '#666', marginBottom: 10, letterSpacing: '0.12em' }}>SOURCE</div>
                  {programView.map((instr, idx) => {
                    const isActive = idx === state.pc;
                    const hasBp = state.breakpoints.includes(idx);
                    return (
                      <div
                        key={`${instr.addr}-${idx}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: isActive ? 'rgba(255,215,0,0.12)' : 'transparent',
                          border: `1px solid ${isActive ? 'rgba(255,215,0,0.35)' : 'transparent'}`,
                          color: isActive ? '#FFD700' : '#888',
                          cursor: 'pointer',
                        }}
                        onClick={() => toggleBreakpoint(idx)}
                      >
                        <span style={{ width: 26, color: '#444' }}>{instr.line.toString().padStart(2, '0')}</span>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 6,
                            border: `1px solid ${hasBp ? '#FF4444' : 'rgba(255,255,255,0.08)'}`,
                            background: hasBp ? '#FF4444' : 'transparent',
                            boxShadow: hasBp ? '0 0 10px rgba(255,68,68,0.6)' : 'none',
                          }}
                        />
                        <span style={{ color: '#666', width: 80 }}>{instr.addr}</span>
                        <span>{instr.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    border: `1px solid ${Y_BORDER}`,
                    borderRadius: 12,
                    background: '#090909',
                    padding: 12,
                    fontFamily: FONT,
                    fontSize: 12,
                  }}
                >
                  <div style={{ color: '#666', marginBottom: 8, letterSpacing: '0.12em' }}>CONSOLE</div>
                  <div
                    ref={consoleRef}
                    style={{
                      height: 120,
                      overflow: 'auto',
                      background: '#0b0b0b',
                      borderRadius: 8,
                      padding: '8px 10px',
                      color: '#aaa',
                      lineHeight: 1.6,
                      marginBottom: 8,
                    }}
                  >
                    {state.console.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                  <input
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCommand(command);
                        setCommand('');
                      }
                    }}
                    placeholder="Type a gdb command..."
                    style={{
                      width: '100%',
                      background: '#070707',
                      border: `1px solid ${Y_BORDER}`,
                      borderRadius: 8,
                      padding: '8px 10px',
                      color: '#FFD700',
                      fontFamily: FONT,
                      fontSize: 12,
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    border: `1px solid ${Y_BORDER}`,
                    borderRadius: 12,
                    background: '#070707',
                    padding: 14,
                    fontFamily: FONT,
                  }}
                >
                  <div style={{ color: '#666', marginBottom: 8, letterSpacing: '0.12em' }}>STATUS</div>
                  <div style={{ color: '#FFD700', fontSize: 13, marginBottom: 6 }}>
                    {state.pc >= PROGRAM.length ? 'Program exited' : currentInstr?.text}
                  </div>
                  <div style={{ color: '#666', fontSize: 11 }}>
                    {state.running ? 'RUNNING' : 'PAUSED'} · {currentInstr?.fn.toUpperCase()} · {currentInstr?.addr}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div
                    style={{
                      border: `1px solid ${Y_BORDER}`,
                      borderRadius: 12,
                      background: '#090909',
                      padding: 12,
                      fontFamily: FONT,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ color: '#666', marginBottom: 6, letterSpacing: '0.12em' }}>REGISTERS</div>
                    {formatRegisters(state.regs).map((line) => (
                      <div key={line} style={{ color: '#ccc', marginBottom: 4 }}>{line}</div>
                    ))}
                  </div>
                  <div
                    style={{
                      border: `1px solid ${Y_BORDER}`,
                      borderRadius: 12,
                      background: '#090909',
                      padding: 12,
                      fontFamily: FONT,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ color: '#666', marginBottom: 6, letterSpacing: '0.12em' }}>STACK FRAMES</div>
                    {state.frames
                      .slice()
                      .reverse()
                      .map((frame, idx) => (
                        <div key={`${frame.name}-${idx}`} style={{ color: '#ccc', marginBottom: 6 }}>
                          <div style={{ color: '#FFD700' }}>{frame.name}()</div>
                          <div style={{ color: '#777', fontSize: 11 }}>
                            {Object.entries(frame.locals)
                              .map(([k, v]) => `${k}=${v}`)
                              .join(' · ')}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div
                  style={{
                    flex: 1,
                    border: `1px solid ${Y_BORDER}`,
                    borderRadius: 12,
                    background: '#070707',
                    padding: 12,
                    fontFamily: FONT,
                    fontSize: 12,
                  }}
                >
                  <div style={{ color: '#666', marginBottom: 6, letterSpacing: '0.12em' }}>MEMORY MAP</div>
                  {formatMemory(state.frames, state.regs).map((line) => (
                    <div key={line} style={{ color: '#ccc', marginBottom: 4 }}>{line}</div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    onClick={state.running ? () => setState((prev) => ({ ...prev, running: false })) : startRunning}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1px solid ${Y_BORDER}`,
                      background: state.running ? 'rgba(255,68,68,0.12)' : 'rgba(255,215,0,0.12)',
                      color: state.running ? '#FF6666' : '#FFD700',
                      fontFamily: FONT,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {state.running ? 'PAUSE' : 'RUN'}
                  </button>
                  <button
                    onClick={stepOver}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1px solid ${Y_BORDER}`,
                      background: 'rgba(255,255,255,0.02)',
                      color: '#ccc',
                      fontFamily: FONT,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    STEP OVER
                  </button>
                  <button
                    onClick={stepInto}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1px solid ${Y_BORDER}`,
                      background: 'rgba(255,255,255,0.02)',
                      color: '#ccc',
                      fontFamily: FONT,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    STEP INTO
                  </button>
                  <button
                    onClick={stepOut}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1px solid ${Y_BORDER}`,
                      background: 'rgba(255,255,255,0.02)',
                      color: '#ccc',
                      fontFamily: FONT,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    STEP OUT
                  </button>
                  <button
                    onClick={reset}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: `1px solid ${Y_BORDER}`,
                      background: 'rgba(255,255,255,0.02)',
                      color: '#777',
                      fontFamily: FONT,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    RESET
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
