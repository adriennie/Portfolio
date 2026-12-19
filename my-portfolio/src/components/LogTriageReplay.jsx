import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { logTriageReplay } from '../data/logTriageReplay.js';

const { chunks, citations, command, source } = logTriageReplay;
const citedLines = new Set(citations.map((citation) => citation.line));
const totalAnomalies = chunks.reduce((sum, chunk) => sum + chunk.anomalies, 0);

// One flat timeline: each sample line, then the chunk's table row, then each citation check.
const events = [
  ...chunks.flatMap((chunk) => [
    ...chunk.sample.map((line) => ({ type: 'line', chunk: chunk.index, line, delay: 240 })),
    { type: 'row', chunk: chunk.index, delay: 520 },
  ]),
  ...citations.map((citation) => ({ type: 'citation', citation, delay: 700 })),
];

export default function LogTriageReplay({ language }) {
  const t = (english, german) => (language === 'de' ? german : english);
  const number = (value, digits = 0) => value.toLocaleString(language === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef(null);
  const started = useRef(false);

  // Start once when the replay scrolls into view; reduced motion shows the finished run.
  useEffect(() => {
    if (reducedMotion) { setStep(events.length); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        setPlaying(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    if (rootRef.current) observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= events.length) { setPlaying(false); return undefined; }
    const timer = window.setTimeout(() => setStep((current) => current + 1), events[step].delay);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  const shown = events.slice(0, step);
  const visibleLines = useMemo(() => shown.filter((event) => event.type === 'line').slice(-9), [step]);
  const rows = shown.filter((event) => event.type === 'row').map((event) => chunks[event.chunk - 1]);
  const checks = shown.filter((event) => event.type === 'citation').map((event) => event.citation);
  const flagged = rows.reduce((sum, chunk) => sum + chunk.anomalies, 0);
  const finished = step >= events.length;

  const replay = () => {
    setStep(reducedMotion ? events.length : 0);
    setPlaying(!reducedMotion);
  };

  return (
    <div ref={rootRef} className="min-w-0 space-y-5 rounded-3xl border border-line bg-surface p-4 shadow-2xl backdrop-blur-xl sm:p-7">
      <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-link">{t('Recorded stream replay', 'Aufgezeichneter Lauf')}</span>
          <h3 className="text-lg font-bold text-ink sm:text-xl">{t('2,000 HDFS lines in four chunks', '2.000 HDFS-Zeilen in vier Blöcken')}</h3>
          <p className="max-w-2xl text-[11px] leading-relaxed text-muted">
            {t(`Chunk numbers come from the repository’s recorded run; the log lines are real lines from ${source}. Highlighted lines are the ones the analyze run cited.`, `Die Werte je Block stammen aus dem aufgezeichneten Lauf im Repository, die Logzeilen sind echte Zeilen aus ${source}. Hervorgehoben sind die Zeilen, die der analyze-Lauf zitiert hat.`)}
          </p>
        </div>
        <button type="button" onClick={replay} className="w-fit rounded-xl border border-accent-500/30 bg-accent-600/10 px-3 py-2 font-mono text-xs text-link transition-colors hover:bg-accent-700/20">
          {playing ? t('Playing…', 'Läuft …') : t('↻ Replay', '↻ Nochmal')}
        </button>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-mist">
          <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-neon-400/70" /><span className="h-2 w-2 rounded-full bg-amber-300/70" /><span className="h-2 w-2 rounded-full bg-emerald-400/70" />
            <span className="ml-2 truncate font-mono text-[10px] text-muted">$ {command}</span>
          </div>
          <ol className="h-64 space-y-1 overflow-hidden p-3 font-mono text-[10px] leading-relaxed sm:text-[11px]" aria-label={t('Streamed log lines', 'Logzeilen im Datenstrom')}>
            <AnimatePresence initial={false}>
              {visibleLines.map(({ line, chunk }) => (
                <motion.li
                  key={line.n}
                  layout={!reducedMotion}
                  initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex gap-2 truncate rounded px-1 ${citedLines.has(line.n) ? 'bg-accent-600/15 text-link' : 'text-muted'}`}
                >
                  <span className="w-12 flex-none text-right text-muted">c{chunk}:{line.n}</span>
                  <span className="truncate">{line.text}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>

        <div className="min-w-0 space-y-3">
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[300px] text-left font-mono text-[11px]">
              <thead className="bg-mist text-[10px] uppercase tracking-wide text-muted">
                <tr><th className="px-3 py-2">{t('Chunk', 'Block')}</th><th className="px-2 py-2">{t('Lines', 'Zeilen')}</th><th className="px-2 py-2">{t('Tmpl', 'Vorl.')}</th><th className="px-2 py-2">Anom.</th><th className="px-3 py-2 text-right">{t('Latency', 'Latenz')}</th></tr>
              </thead>
              <tbody>
                {chunks.map((chunk) => {
                  const done = rows.includes(chunk);
                  return (
                    <tr key={chunk.index} className={`border-t border-line transition-opacity duration-300 ${done ? 'text-ink' : 'text-muted'}`}>
                      <td className="px-3 py-2">{chunk.index}</td>
                      <td className="px-2 py-2">{done ? number(chunk.cumulative) : '—'}</td>
                      <td className="px-2 py-2">{done ? chunk.templates : '—'}</td>
                      <td className="px-2 py-2 text-link">{done ? chunk.anomalies : '—'}</td>
                      <td className={`px-3 py-2 text-right ${done && chunk.index > 1 ? 'text-good' : ''}`}>{done ? `${number(chunk.latencyMs, Number.isInteger(chunk.latencyMs) ? 0 : 1)} ms` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-mist p-3">
              <div className="text-[10px] font-mono uppercase tracking-wide text-muted">{t('Anomalies flagged', 'Markierte Anomalien')}</div>
              <div className="mt-1 font-mono text-lg font-bold text-ink">{flagged} <span className="text-xs text-muted">/ {totalAnomalies}</span></div>
            </div>
            <div className="rounded-2xl border border-line bg-mist p-3">
              <div className="text-[10px] font-mono uppercase tracking-wide text-muted">{t('Warm-chunk speed-up', 'Schneller nach dem ersten Block')}</div>
              <div className="mt-1 font-mono text-lg font-bold text-ink">{rows.length > 1 ? `${number(chunks[0].latencyMs / rows[rows.length - 1].latencyMs, 1)}×` : '—'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-mist p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wide text-link">{t('Citation check', 'Zitatprüfung')} · analyze --limit 3</span>
          <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] transition-colors ${finished ? 'border-good-line bg-emerald-400/10 text-good' : 'border-line text-muted'}`}>
            {finished ? t('lines exist · no AI yet', 'Zeilen vorhanden · noch ohne KI') : t('waiting for stream…', 'wartet auf den Datenstrom …')}
          </span>
        </div>
        <ul className="space-y-2 font-mono text-[11px]">
          {citations.map((citation) => {
            const checked = checks.includes(citation);
            return (
              <li key={citation.block} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={checked ? 'text-good' : 'text-muted'}>{checked ? '✓' : '○'}</span>
                <span className="text-soft">{citation.block.slice(0, 18)}…</span>
                <span className="text-muted">{t('cites line', 'zitiert Zeile')} {citation.line}</span>
                <span className={`transition-opacity duration-300 ${checked ? 'text-muted opacity-100' : 'opacity-0'}`}>→ {t('found in active window · verified', 'im aktiven Fenster gefunden · bestätigt')}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[10px] leading-relaxed text-muted">{t('No AI model is connected yet: the code cites lines it has just read, so all 24 of 24 exist. The stream and analyze runs are separate recorded commands (52 and 24 anomalies respectively).', 'Noch ist kein KI-Modell angeschlossen: Der Code zitiert Zeilen, die er gerade gelesen hat, deshalb gibt es alle 24 von 24. stream und analyze sind getrennte aufgezeichnete Befehle (52 und 24 Anomalien).')}</p>
      </div>
    </div>
  );
}
