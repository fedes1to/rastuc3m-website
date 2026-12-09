import { useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';

interface ScrambleTextProps {
  text: string;
  trigger?: unknown;
  speedMs?: number;
  className?: string;
  style?: React.CSSProperties;
}

/** Always starts resolved so text is never stuck as gibberish; scrambles cleanly on hover */
export function ScrambleText({
  text,
  speedMs = 20,
  className,
  style,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runScramble = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    let iteration = 0;
    timerRef.current = window.setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '·' || ch === '.' || ch === '→') return ch;
            if (idx < iteration) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      iteration += 1.4;
      if (iteration >= text.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setDisplay(text);
      }
    }, speedMs);
  };

  return (
    <span className={className} style={style} onMouseEnter={runScramble}>
      {display}
    </span>
  );
}
