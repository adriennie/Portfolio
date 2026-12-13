import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Magnetic, ScrambleText, SelectionFrame } from './MotionKit.jsx';
import profilePhoto from '../assets/image.png';
import { ChartIcon, LlmIcon, PythonIcon, RustIcon, ShieldIcon, TerminalIcon } from './Icons3D.jsx';

// The name as 3D letters. Sizes and blues vary so the row reads as objects on a floor.
const LETTERS = [
  { char: 'A', size: 1, color: '#ffffff', drift: -10 },
  { char: 'D', size: 0.8, color: '#b9d0ff', drift: -34 },
  { char: 'R', size: 1.04, color: '#ffffff', drift: -18 },
  { char: 'I', size: 0.84, color: '#b9d0ff', drift: -42 },
  { char: 'K', size: 0.96, color: '#ffffff', drift: -14 },
  { char: 'A', size: 0.8, color: '#8db3ff', drift: -30 },
];
const LETTER_SIDE = Array.from({ length: 14 }, (_, step) => `${((step + 1) * 0.0075).toFixed(4)}em ${((step + 1) * 0.0065).toFixed(4)}em 0 var(--letter-side)`)
  .concat('0.14em 0.16em 0.12em rgba(14,28,64,0.35)').join(', ');

// Each icon starts around the name and ends around the introduction one screen below.
// x is in vw and y in svh; `lag` delays the start so the icons fall at different speeds.
const WIDE = [
  { Icon: PythonIcon, size: 'clamp(5rem,9vw,9rem)', from: [7, 15], to: [4, 118], turn: [-14, 10], lag: 0.05 },
  { Icon: LlmIcon, size: 'clamp(5.5rem,10vw,10rem)', from: [79, 13], to: [85, 115], turn: [10, -8], lag: 0.22 },
  { Icon: RustIcon, size: 'clamp(4.5rem,8vw,8rem)', from: [60, 11], to: [87, 158], turn: [-8, 70], lag: 0 },
  { Icon: ChartIcon, size: 'clamp(3.5rem,5.5vw,5.5rem)', from: [33, 14], to: [5, 154], turn: [12, -14], lag: 0.15 },
  { Icon: ShieldIcon, size: 'clamp(3.5rem,5vw,5rem)', from: [91, 50], to: [67, 112], turn: [12, -6], lag: 0.1 },
  { Icon: TerminalIcon, size: 'clamp(3rem,4.5vw,4.5rem)', from: [2, 56], to: [27, 111], turn: [-12, 12], lag: 0.28 },
];
const NARROW = [
  { Icon: PythonIcon, size: '5rem', from: [6, 12], to: [5, 110], turn: [-14, 10], lag: 0.05 },
  { Icon: LlmIcon, size: '5.5rem', from: [70, 12], to: [72, 109], turn: [10, -8], lag: 0.2 },
  { Icon: RustIcon, size: '4.25rem', from: [46, 14], to: [40, 111], turn: [-8, 70], lag: 0 },
  { Icon: ChartIcon, size: '3.25rem', from: [56, 24], to: [80, 124], turn: [12, -14], lag: 0.15 },
];

function TravellingIcon({ item, progress, index, still }) {
  const { Icon, size, from, to, turn, lag } = item;
  const range = [lag, 1];
  const x = useTransform(progress, range, [`${from[0]}vw`, `${to[0]}vw`]);
  const y = useTransform(progress, range, [`${from[1]}svh`, `${to[1]}svh`]);
  const rotate = useTransform(progress, range, turn);
  return (
    <motion.div
      className="absolute left-0 top-0 will-change-transform"
      style={still ? { width: size, x: `${from[0]}vw`, y: `${from[1]}svh`, rotate: turn[0] } : { width: size, x, y, rotate }}
    >
      <div className="icon-enter" style={{ animationDelay: `${0.4 + index * 0.08}s` }}>
        <div className="icon-bob" style={{ animationDelay: `${index * -0.9}s` }}><Icon /></div>
      </div>
    </motion.div>
  );
}

// Opening sequence: a blue stage with the name in 3D, which scrolls up into a short introduction
// while the icons fall with it.
export default function HeroStage({ t, focusAreas, onNavigate, onOpenResume }) {
  const still = useReducedMotion();
  const stageRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] });
  const corner = useTransform(scrollYProgress, [0, 0.35], ['0rem', '4rem']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  return (
    <div ref={stageRef} className="relative -mt-[4.25rem] overflow-x-clip">
      <motion.section
        id="home"
        className="relative flex min-h-[100svh] scroll-mt-28 flex-col justify-end overflow-hidden bg-gradient-to-b from-stage-from to-stage-to px-4 pb-28 pt-[calc(24svh+5rem)] text-white md:pt-24 sm:px-8 lg:px-12 lg:pb-12"
        style={still ? undefined : { borderBottomLeftRadius: corner, borderBottomRightRadius: corner }}
      >
        <h1 className="relative">
          <span className="sr-only">Adrika Pradhan</span>
          <span aria-hidden="true" className="absolute bottom-full left-[2vw] mb-[0.3em] -rotate-6 font-hand text-[clamp(1.75rem,3.2vw,3.25rem)] font-bold leading-none md:left-[16vw]">{t('hello, I’m', 'hallo, ich bin')}</span>
          <span aria-hidden="true" className="flex items-baseline justify-center font-display font-bold leading-[0.8] tracking-[-0.02em] text-[length:min(25vw,52svh)]">
            {LETTERS.map((letter, index) => <Letter key={index} letter={letter} index={index} progress={scrollYProgress} still={still} />)}
          </span>
          <span aria-hidden="true" className="mt-[0.35em] block text-right font-display text-[clamp(2.25rem,7vw,6.5rem)] font-light uppercase leading-none tracking-[-0.02em] -skew-x-12">
            <span className="mr-[0.15em] inline-block align-[0.15em] text-[0.5em] text-spark">✦</span>Pradhan
          </span>
        </h1>

        <motion.div style={still ? undefined : { opacity: copyOpacity }} className="relative mt-8 flex flex-col gap-6 lg:-mt-16 lg:max-w-[58%]">
          <div className="space-y-2">
            <p className="font-display text-lg font-medium sm:text-xl">{t('Master’s student in AI at USI Lugano', 'Masterstudium KI an der USI Lugano')}</p>
            <p className="min-h-7 font-mono text-base sm:text-lg"><ScrambleText phrases={focusAreas} /></p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <a href="#projects" onClick={(event) => onNavigate(event, 'projects')} className="tactile inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-accent-700 transition-colors hover:bg-accent-100">
                {t('See what I’ve made', 'Meine Projekte')} <span aria-hidden="true">↓</span>
              </a>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={onOpenResume} className="tactile inline-flex min-h-12 items-center rounded-full bg-[#06080f] px-6 text-sm font-bold text-white transition-colors hover:bg-accent-900">{t('My CV', 'Mein Lebenslauf')}</button>
            </Magnetic>
            {[['GitHub', 'https://github.com/adriennie'], ['LinkedIn', 'https://www.linkedin.com/in/adrika-pradhan-3a92622ba/']].map(([label, href]) => (
              <Magnetic key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="tactile inline-flex min-h-12 items-center px-2 text-sm font-medium underline decoration-white/60 underline-offset-4 transition-colors hover:decoration-white">{label}</a>
              </Magnetic>
            ))}
          </div>
        </motion.div>
      </motion.section>

      <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pb-24 pt-44" aria-label={t('Introduction', 'Vorstellung')}>
        <div className="grid w-full max-w-5xl items-center gap-12 md:max-w-[min(68vw,64rem)] lg:grid-cols-[17rem_1fr] lg:gap-16">
          <div className="relative mx-auto h-64 w-72 flex-none lg:mx-0 lg:h-80 lg:w-full">
            <Snapshot src={profilePhoto.src} alt="Portrait of Adrika Pradhan" caption={t('me', 'ich')} className="left-0 top-0 z-10 -rotate-6" />
            <Snapshot src="https://github.com/adriennie.png?size=384" alt="Illustrated avatar Adrika uses on GitHub" caption={t('me, on GitHub', 'ich, auf GitHub')} className="bottom-0 right-0 rotate-6" />
          </div>
          <div className="space-y-5">
            <h2 className="font-display text-[clamp(2.25rem,min(5vw,9svh),4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
              {t('Hi, I’m', 'Hi, ich bin')} <SelectionFrame>Adrika</SelectionFrame>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-soft sm:text-lg">
              {t('My first deep-learning project was meant to clean up astronomy images. It turned them all black. I wrote down why, and I’ve cared about checking results ever since.', 'Mein erstes Deep-Learning-Projekt sollte Astronomiebilder entrauschen. Es machte sie alle schwarz. Ich habe aufgeschrieben, warum, und seitdem ist mir das Prüfen von Ergebnissen wichtig.')}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-soft sm:text-lg">
              {t('These days I mostly work on language models: making them cheaper to run, and harder to fool.', 'Heute arbeite ich vor allem an Sprachmodellen: Sie sollen günstiger laufen und schwerer zu täuschen sein.')}
            </p>
            <div>
              <p className="-rotate-1 font-hand text-xl font-bold text-hot sm:text-2xl">{t('right now', 'gerade')}</p>
              <ul className="mt-1 space-y-1 text-base text-ink">
                <li>{t('Studying for my M.Sc. in AI in Lugano', 'Ich mache meinen M.Sc. in KI in Lugano')}</li>
                <li>{t('Learning German (A1, be kind)', 'Ich lerne Deutsch (A1, bitte Geduld)')}</li>
                <li>{t('Looking for research projects and studentships', 'Ich suche Forschungsprojekte und Studierendenstellen')}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="hidden md:block">{WIDE.map((item, index) => <TravellingIcon key={index} item={item} index={index} progress={scrollYProgress} still={still} />)}</div>
        <div className="md:hidden">{NARROW.map((item, index) => <TravellingIcon key={index} item={item} index={index} progress={scrollYProgress} still={still} />)}</div>
      </div>
    </div>
  );
}

// A photo print, held on with a strip of tape.
function Snapshot({ src, alt, caption, className }) {
  return (
    <figure className={`absolute w-40 bg-white p-2 pb-1 shadow-[0_10px_28px_rgba(14,28,64,0.2)] lg:w-44 ${className}`}>
      <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-3 bg-sun/60" />
      <img src={src} alt={alt} width="176" height="176" decoding="async" loading="lazy" className="aspect-square w-full object-cover" />
      <figcaption className="py-1 text-center font-hand text-base font-bold text-[#0a0a0a]">{caption}</figcaption>
    </figure>
  );
}

function Letter({ letter, index, progress, still }) {
  const y = useTransform(progress, [0, 1], ['0%', `${letter.drift}%`]);
  return (
    <motion.span className="inline-block will-change-transform" style={{ fontSize: `${letter.size}em`, y: still ? 0 : y }}>
      <span className="letter-enter inline-block" style={{ color: letter.color, textShadow: LETTER_SIDE, animationDelay: `${index * 0.07}s` }}>{letter.char}</span>
    </motion.span>
  );
}
