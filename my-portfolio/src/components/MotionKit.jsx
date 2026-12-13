import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Pulls its child slightly toward the pointer and springs back on leave. Pointer devices only.
export function Magnetic({ children, strength = 0.25, className = 'inline-flex' }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);

  const onMove = (event) => {
    if (reducedMotion || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={className}
      style={{ transition: 'transform 380ms cubic-bezier(0.22, 1.4, 0.36, 1)' }}
    >
      {children}
    </span>
  );
}

const SCRAMBLE_GLYPHS = '!<>-_\\/[]{}=+*^?#01';

// Cycles through phrases, decrypting each one character by character.
export function ScrambleText({ phrases, interval = 2600, className }) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState(phrases[0]);

  useEffect(() => {
    setIndex(0);
    setDisplay(phrases[0]);
  }, [phrases.join('|')]);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(phrases[index]);
      const timer = window.setTimeout(() => setIndex((i) => (i + 1) % phrases.length), interval);
      return () => window.clearTimeout(timer);
    }
    const from = display;
    const to = phrases[index];
    const length = Math.max(from.length, to.length);
    const queue = Array.from({ length }, (_, i) => {
      const start = Math.floor(Math.random() * 12);
      return { from: from[i] || '', to: to[i] || '', start, end: start + 8 + Math.floor(Math.random() * 12) };
    });
    let frame = 0;
    let raf;
    let timer;
    const step = () => {
      let done = 0;
      const text = queue.map(({ from: a, to: b, start, end }) => {
        if (frame >= end) { done += 1; return b; }
        if (frame >= start) return b === ' ' ? ' ' : SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        return a;
      }).join('');
      setDisplay(text);
      if (done === queue.length) {
        timer = window.setTimeout(() => setIndex((i) => (i + 1) % phrases.length), interval);
        return;
      }
      frame += 1;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(timer); };
  }, [index, reducedMotion, phrases.join('|')]);

  return (
    <span className={className} aria-live="off">
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{phrases.join(', ')}</span>
    </span>
  );
}

// A heading line that rises through an invisible mask the first time it enters the viewport.
// The wrapper is observed, not the moving line: the line starts clipped, so it never "intersects".
export function MaskReveal({ children, delay = 0, className = '' }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span
      className={`block overflow-hidden pb-[0.16em] -mb-[0.08em] ${className}`}
      initial={reducedMotion ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: '105%' }, shown: { y: '0%' } }}
        transition={{ duration: 0.75, delay, ease: [0.2, 0.75, 0.25, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

// Section title with a handwritten remark beside it.
export function SectionHeading({ title, note, intro }) {
  return (
    <header className="max-w-4xl space-y-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
          <MaskReveal>{title}</MaskReveal>
        </h2>
        {note && <p className="-rotate-2 pb-1 font-hand text-xl font-bold text-hot sm:text-2xl">{note}</p>}
      </div>
      {intro && <p className="max-w-2xl text-base leading-relaxed text-soft">{intro}</p>}
    </header>
  );
}

// Pink selection box with corner handles, like an object selected in a design tool.
export function FrameHandles() {
  return ['-left-1.5 -top-1.5', '-right-1.5 -top-1.5', '-bottom-1.5 -left-1.5', '-bottom-1.5 -right-1.5'].map((corner) => (
    <span key={corner} aria-hidden="true" className={`absolute h-3 w-3 bg-hot ${corner}`} />
  ));
}

export function SelectionFrame({ children }) {
  return (
    <span className="relative mx-[0.12em] inline-block -rotate-2 border-[3px] border-hot px-[0.18em] pb-[0.08em] text-hot">
      {children}
      <FrameHandles />
      <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute -bottom-[0.5em] right-[8%] h-[0.62em] w-[0.62em] text-ink"><path d="M3 2l18 8.5-8 2.2L9.5 21z" fill="currentColor" stroke="var(--color-page)" strokeWidth="1.5" strokeLinejoin="round" /></svg>
    </span>
  );
}
