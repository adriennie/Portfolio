import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { linesOfCode } from '../lib/linesOfCode.js';
import { featuredProjects, projects } from '../data/projects/index.js';
import { localiseProject } from '../data/projects/localise.js';
import { allProjectsHref, projectHref } from '../lib/links.js';
import ProjectEvidence from './ProjectEvidence.jsx';
import { FrameHandles } from './MotionKit.jsx';

// Screen heights of scrolling spent on each project while the carousel is pinned.
const SCROLL_PER_PROJECT = 60;

const pick = (field, language) => (field ? field[language] ?? field.en : '');
const projectTitle = (project) => project.card.title || project.title;

// Rests on each project for part of the scroll, then moves to the next one.
const dwell = (position) => {
  const index = Math.floor(position);
  const part = Math.min(1, Math.max(0, (position - index - 0.25) / 0.5));
  return index + part * part * (3 - 2 * part);
};

function AllProjectsLink({ language }) {
  return (
    <a href={allProjectsHref(language)} className="tactile inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-bold text-ink transition-colors hover:border-accent-500 hover:text-link">
      {language === 'de' ? `Alle ${projects.length} Projekte ansehen` : `See all ${projects.length} projects`} <span aria-hidden="true">→</span>
    </a>
  );
}

function Pager({ items, active, goTo, language }) {
  const arrow = 'tactile grid h-11 w-11 flex-none place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-accent-500 hover:text-link disabled:opacity-35';
  return (
    <div className="flex items-center justify-center gap-3">
      <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={language === 'de' ? 'Vorheriges Projekt' : 'Previous project'} className={arrow}>←</button>
      <div className="flex">
        {items.map((project, index) => (
          <button key={project.id} type="button" aria-current={active === index ? 'true' : undefined} aria-label={projectTitle(project)} onClick={() => goTo(index)} className="grid h-11 w-6 place-items-center">
            <span className={`block h-2 rounded-full transition-all duration-300 ${active === index ? 'w-5 bg-hot' : 'w-2 bg-line'}`} />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => goTo(active + 1)} disabled={active === items.length - 1} aria-label={language === 'de' ? 'Nächstes Projekt' : 'Next project'} className={arrow}>→</button>
    </div>
  );
}

// `layout` picks which copy carries the view-transition name, since both layouts are in the page.
function CardCopy({ project, language, layout }) {
  const { card } = project;
  const named = layout === 'stage' ? 'stage:[view-transition-name:var(--vt)]' : 'stack:[view-transition-name:var(--vt)]';
  return (
    <>
      <p className={`text-xs font-medium text-link ${named}`} style={{ '--vt': `project-kicker-${project.id}` }}>{pick(card.kicker, language)} · {linesOfCode(project.id, language).label}</p>
      <h3 className="font-display text-[clamp(1.6rem,2.5vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-ink">
        <span className={named} style={{ '--vt': `project-title-${project.id}` }}>{projectTitle(project)}</span>
      </h3>
      <p className="text-sm leading-relaxed text-soft">{pick(card.summary, language)}</p>
      {card.part && <p className="text-sm leading-relaxed text-soft"><strong className="text-ink">{language === 'de' ? 'Mein Teil:' : 'My part:'}</strong> {pick(card.part, language)}</p>}
      {/* Small laptops have no room for both the chips and "My part" in the carousel. */}
      <div className={`flex flex-wrap gap-1.5 ${card.part && layout === 'stage' ? 'max-xl:hidden [@media(max-height:46rem)]:hidden' : ''}`}>
        {card.chips.map((chip) => <span key={chip} className="rounded-full bg-tint px-2.5 py-1 text-xs text-link">{chip}</span>)}
      </div>
    </>
  );
}

function Note({ project, language }) {
  return <p className="mb-4 -rotate-1 font-hand text-xl font-bold leading-tight text-ink xl:text-2xl">{pick(project.card.note, language)}</p>;
}

function CardLinks({ project, language }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={projectHref(project.id, language)} className="tactile inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-bold text-white transition-colors hover:bg-accent-700">
        {language === 'de' ? 'Zum Projekt' : 'Read about it'} <span aria-hidden="true">→</span>
      </a>
      {project.video && (
        <a href={`https://youtu.be/${project.video.youtubeId}`} target="_blank" rel="noreferrer" className="tactile inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-ink transition-colors hover:border-accent-500 hover:text-link">
          ▶ {language === 'de' ? 'Demo' : 'Watch demo'}
        </a>
      )}
    </div>
  );
}

function StageCard({ project, index, position, active, goTo, language }) {
  const distance = useTransform(position, (value) => index - value);
  const x = useTransform(distance, (value) => `${value * 104}%`);
  const scale = useTransform(distance, (value) => 1 - Math.min(Math.abs(value), 1) * 0.12);
  const rotateY = useTransform(distance, (value) => Math.max(-1, Math.min(1, value)) * -14);
  const opacity = useTransform(distance, (value) => 1 - Math.min(Math.abs(value), 1) * 0.45);
  const current = active === index;

  return (
    <motion.article
      data-tone={project.card.tone}
      className={`absolute inset-0 grid grid-cols-12 overflow-hidden rounded-3xl bg-surface shadow-[0_24px_70px_color-mix(in_oklab,var(--color-accent-500)_22%,transparent)] ${current ? '' : 'cursor-pointer'}`}
      style={{ x, scale, rotateY, opacity }}
      onClick={current ? undefined : (event) => { event.preventDefault(); goTo(index); }}
      onFocus={current ? undefined : () => goTo(index)}
    >
      <div className="col-span-5 flex min-w-0 flex-col justify-center gap-4 p-7 xl:p-9 [@media(max-height:46rem)]:gap-3 [@media(max-height:46rem)]:py-4">
        <CardCopy project={project} language={language} layout="stage" />
        <CardLinks project={project} language={language} />
      </div>
      <div className="col-span-7 flex min-w-0 flex-col justify-center bg-tone p-7 xl:p-9">
        <Note project={project} language={language} />
        <ProjectEvidence project={project} language={language} />
      </div>
    </motion.article>
  );
}

// Large screens: the section pins while scrolling moves each project into the centre frame.
function PinnedCarousel({ items, language }) {
  const trackRef = useRef(null);
  const last = items.length - 1;
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const target = useTransform(scrollYProgress, (value) => dwell(value * last));
  const position = useSpring(target, { stiffness: 260, damping: 36 });
  useMotionValueEvent(target, 'change', (value) => setActive(Math.min(last, Math.max(0, Math.round(value)))));

  const scrollToProject = (index, behavior) => {
    const track = trackRef.current;
    if (!track?.offsetHeight) return;
    const start = track.getBoundingClientRect().top + window.scrollY;
    const range = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: start + (last ? (range * index) / last : 0), behavior });
  };

  return (
    <div ref={trackRef} className="relative left-1/2 hidden w-screen -translate-x-1/2 stage:-mt-10 stage:block" style={{ height: `calc(100svh + ${last * SCROLL_PER_PROJECT}svh)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-5 overflow-clip pt-16">
        <AllProjectsLink language={language} />
        <div className="relative h-[min(31rem,calc(100svh-15rem))] w-[min(66rem,80vw)]" style={{ perspective: '1600px' }}>
          {items.map((project, index) => (
            <StageCard key={project.id} project={project} index={index} position={position} active={active} goTo={(next) => scrollToProject(next, 'smooth')} language={language} />
          ))}
          <div aria-hidden="true" className="pointer-events-none absolute -inset-2.5 border-[3px] border-hot">
            <FrameHandles />
            <span className="absolute -bottom-[2.1rem] left-1/2 -translate-x-1/2 whitespace-nowrap bg-hot px-2.5 py-1 text-xs font-bold text-page">{active + 1} / {items.length}</span>
          </div>
        </div>
        <div className="mt-6"><Pager items={items} active={active} goTo={(next) => scrollToProject(next, 'smooth')} language={language} /></div>
      </div>
    </div>
  );
}

// One card of the vertical stack. It sticks near the top while the next card slides up over it.
function StackCard({ project, index, count, language }) {
  const startRef = useRef(null);
  const cardRef = useRef(null);
  const endRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isLast = index === count - 1;
  // 0 when the next card enters at the bottom of the screen, 1 when it has covered this one.
  const { scrollYProgress } = useScroll({ target: endRef, offset: ['start end', 'start 88px'] });
  const scale = useTransform(scrollYProgress, [0.25, 1], [1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0.55, 1], [1, 0]);
  const moves = !isLast && !reducedMotion;

  // A card taller than the screen sticks only once its last line has been visible.
  useEffect(() => {
    const card = cardRef.current;
    const place = () => {
      const room = document.documentElement.clientHeight - card.offsetHeight - 24;
      card.style.top = `${Math.min(88, room)}px`;
    };
    const observer = new ResizeObserver(place);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={startRef} aria-hidden="true" className="scroll-mt-[5.5rem]" />
      <article
        data-tone={project.card.tone}
        ref={cardRef}
        className="mx-auto mb-8 max-w-xl motion-safe:sticky"
        onFocus={(event) => { if (event.target.matches(':focus-visible')) startRef.current?.scrollIntoView({ block: 'start' }); }}
      >
        <motion.div className="flex origin-top flex-col gap-4 rounded-3xl border border-line bg-surface p-5 will-change-transform" style={moves ? { scale, opacity } : undefined}>
          <CardCopy project={project} language={language} layout="stack" />
          <div className="rounded-2xl bg-tone p-4">
            <Note project={project} language={language} />
            <p className="text-xl font-bold text-ink">{project.stats[0].value}</p>
            <p className="mt-1 text-xs text-muted">{project.stats[0].label}</p>
          </div>
          <div className="flex items-end justify-between gap-3">
            <CardLinks project={project} language={language} />
            <span className="flex-none bg-hot px-2 py-0.5 text-xs font-bold text-page">{index + 1} / {count}</span>
          </div>
        </motion.div>
      </article>
      {/* Where the next card starts. Unlike the cards, this marker never sticks, so it can be measured. */}
      <div ref={endRef} aria-hidden="true" className="h-px" />
    </>
  );
}

// Phones and short windows: projects follow the page's own vertical scroll as a stack of cards.
// With reduced motion it is a plain list.
function ProjectStack({ items, language }) {
  return (
    <div className="stage:hidden">
      <div>
        {items.map((project, index) => (
          <StackCard key={project.id} project={project} index={index} count={items.length} language={language} />
        ))}
      </div>
      <div className="text-center"><AllProjectsLink language={language} /></div>
    </div>
  );
}

// The home page's selection. Every project is on the "All projects" page.
export default function ProjectShowcase({ language }) {
  const items = featuredProjects.map((project) => localiseProject(project, language));
  return (
    <>
      <PinnedCarousel items={items} language={language} />
      <ProjectStack items={items} language={language} />
    </>
  );
}
