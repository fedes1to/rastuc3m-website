import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface KineticRevealProps {
  children: ReactNode;
  delay?: number;
  skew?: number;
  triggerOnScroll?: boolean;
}

export function KineticReveal({
  children,
  delay = 0,
  skew = 2.5,
  triggerOnScroll = true,
}: KineticRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const inner = innerRef.current;
    const wrap = wrapRef.current;
    if (!inner || !wrap) return;

    const animVars: gsap.TweenVars = {
      yPercent: 0,
      skewY: 0,
      opacity: 1,
      duration: 0.72,
      delay,
      ease: 'power4.out',
    };

    if (triggerOnScroll) {
      animVars.scrollTrigger = {
        trigger: wrap,
        start: 'top 90%',
        once: true,
      };
    }

    const tween = gsap.fromTo(
      inner,
      { yPercent: 100, skewY: skew, opacity: 0.25 },
      animVars
    );

    return () => {
      tween.kill();
    };
  }, [delay, skew, triggerOnScroll]);

  return (
    <div
      ref={wrapRef}
      style={{
        clipPath: 'inset(-8% -20% -8% -20%)',
        display: 'block',
        paddingBottom: '8px',
      }}
    >
      <div ref={innerRef} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  );
}
