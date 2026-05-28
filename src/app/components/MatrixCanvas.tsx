import { useEffect, useRef } from 'react';

export function MatrixCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const fontSize = 13;
    const cols = Math.floor(window.innerWidth / fontSize) + 1;
    const drops: number[] = [];
    for (let i = 0; i < cols; i++) {
      drops[i] = Math.random() * -120;
    }

    const hexChars = '0123456789ABCDEF'.split('');
    const asmTokens = ['MOV', 'JMP', 'RET', 'CALL', 'NOP', 'PUSH', 'POP', 'EAX', 'EBX', 'ECX', 'EBP', 'ESP', '0x', 'INT', 'LEA', 'CMP', 'JNE', 'JE', 'XOR', 'AND', 'OR', 'SUB', 'ADD', 'MUL', 'GDB', '>>>', '(gdb)', 'BREAK'];
    const allChars = [...hexChars, ...hexChars, ...hexChars, '0', '1', '%', '#', '@', '/', '\\', '|', '{', '}'];

    let animId: number;

    const draw = () => {
      ctx.fillStyle = 'rgba(5, 5, 5, 0.045)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < drops.length; i++) {
        const isToken = Math.random() > 0.92;
        const char = isToken
          ? asmTokens[Math.floor(Math.random() * asmTokens.length)]
          : allChars[Math.floor(Math.random() * allChars.length)];

        const x = i * fontSize;
        const y = drops[i] * fontSize;

        const r = Math.random();
        if (r > 0.96) {
          ctx.fillStyle = '#FFD700';
          ctx.shadowColor = '#FFD700';
          ctx.shadowBlur = 6;
        } else if (r > 0.8) {
          ctx.fillStyle = 'rgba(255, 200, 0, 0.55)';
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = 'rgba(255, 180, 0, 0.18)';
          ctx.shadowBlur = 0;
        }

        ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.45;
      }

      animId = requestAnimationFrame(draw);
    };

    const startId = setTimeout(() => {
      animId = requestAnimationFrame(draw);
    }, 100);

    return () => {
      clearTimeout(startId);
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
