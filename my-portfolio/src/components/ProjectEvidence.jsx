import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { logTriageReplay } from '../data/logTriageReplay.js';

const BASE_URL = `${import.meta.env.BASE_URL}/`;

// Recorded values, copied from each project's checked-in results.
const throughput = [
  { batch: 1, vllm: 11.97, hf: 9.33 },
  { batch: 4, vllm: 54.89, hf: 99.64 },
  { batch: 16, vllm: 236.68, hf: 403.23 },
  { batch: 32, vllm: 858.6, hf: 286.29 },
];
const ranks = [
  { rank: 4, params: 544768, loss: 2.4458 },
  { rank: 8, params: 1089536, loss: 2.4438 },
  { rank: 16, params: 2179072, loss: 2.4248 },
];
const verdicts = [
  { en: 'Privacy verdicts · development', de: 'Datenschutzentscheidungen · Entwicklung', value: 148, total: 149 },
  { en: 'Privacy verdicts · holdout', de: 'Datenschutzentscheidungen · Holdout', value: 49, total: 49 },
  { en: 'Answers matching reference numbers', de: 'Antworten wie die Referenzzahlen', value: 53, total: 87 },
];

// Sentinel's security floors, copied from its policy reference.
const securityLevels = [
  { level: 'L0', mode: 'Audit', protectedWrites: 'log', writes: 'allow', shell: 'rule' },
  { level: 'L1', mode: 'Guarded', protectedWrites: 'approve', writes: 'allow', shell: 'rule' },
  { level: 'L2', mode: 'Strict', protectedWrites: 'approve', writes: 'allow', shell: 'deny' },
  { level: 'L3', mode: 'Read-only', protectedWrites: 'deny', writes: 'deny', shell: 'deny' },
];
const decisionStyles = {
  allow: 'border-good-line bg-good-bg text-good',
  log: 'border-line bg-mist text-soft',
  rule: 'border-line bg-mist text-soft',
  approve: 'border-warn-line bg-warn-bg text-warn',
  deny: 'border-bad-line bg-bad-bg text-bad',
};

function Bar({ ratio, index, className, vertical = false }) {
  const reducedMotion = useReducedMotion();
  const style = vertical ? { height: `${Math.max(ratio * 100, 2)}%`, transformOrigin: '50% 100%' } : { width: `${Math.max(ratio * 100, 1.5)}%`, transformOrigin: '0 50%' };
  return (
    <motion.span
      className={`block rounded-sm ${className}`}
      style={style}
      initial={reducedMotion ? false : vertical ? { scaleY: 0 } : { scaleX: 0 }}
      whileInView={vertical ? { scaleY: 1 } : { scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.7, delay: 0.1 + index * 0.08, ease: [0.2, 0.75, 0.25, 1] }}
    />
  );
}

function Caption({ children }) {
  return <p className="mt-4 font-mono text-[10px] leading-relaxed text-muted">{children}</p>;
}

function ThroughputChart({ t }) {
  const max = 900;
  return (
    <div>
      <div className="flex h-44 items-end gap-3 sm:h-52" role="img" aria-label={t('Throughput in tokens per second by batch size: vLLM reaches 858.60 at batch 32 versus 286.29 for Hugging Face, but is slower at batches 4 and 16.', 'Durchsatz in Tokens pro Sekunde nach Batchgröße: vLLM erreicht 858,60 bei Batch 32, Hugging Face 286,29; bei Batch 4 und 16 ist vLLM langsamer.')}>
        {throughput.map((row, index) => (
          <div key={row.batch} className="flex h-full flex-1 flex-col justify-end gap-1">
            <div className="flex h-full items-end gap-1">
              <Bar vertical ratio={row.vllm / max} index={index} className="w-1/2 bg-gradient-to-t from-accent-600 to-accent-400" />
              <Bar vertical ratio={row.hf / max} index={index} className="w-1/2 bg-slate-400" />
            </div>
            <span className="text-center font-mono text-[10px] text-muted">{row.batch}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 font-mono text-[10px] text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-accent-600" />vLLM</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-slate-400" />Hugging Face</span>
        <span>{t('tok/s by batch size', 'tok/s nach Batchgröße')}</span>
      </div>
      <Caption>{t('One run per batch size, one Tesla T4. Counting only new tokens for both, batch 32 is 3.56×.', 'Ein Lauf je Batchgröße auf einer Tesla T4. Zählt man nur neue Tokens, sind es bei Batch 32 3,56×.')}</Caption>
    </div>
  );
}

function ChunkChart({ t, number }) {
  const { chunks } = logTriageReplay;
  const max = Math.max(...chunks.map((chunk) => chunk.latencyMs));
  return (
    <div>
      <div className="space-y-3" role="img" aria-label={t('Latency per 500-line chunk drops from 1,716 milliseconds to about 78 after the first chunk.', 'Die Latenz je Block mit 500 Zeilen fällt nach dem ersten Block von 1.716 auf etwa 78 Millisekunden.')}>
        {chunks.map((chunk, index) => (
          <div key={chunk.index} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-3 font-mono text-[11px]">
            <span className="text-muted">{t('chunk', 'Block')} {chunk.index}</span>
            <span className="h-3 rounded-sm bg-tint"><Bar ratio={chunk.latencyMs / max} index={index} className={`h-3 ${index === 0 ? 'bg-slate-400' : 'bg-gradient-to-r from-accent-600 to-accent-400'}`} /></span>
            <span className="text-right text-soft">{number(chunk.latencyMs)} ms</span>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        {[[number(2000), t('lines streamed', 'Zeilen verarbeitet')], ['52', t('anomalies flagged', 'Anomalien markiert')], ['1 / 304', t('labelled anomalies found', 'Labels gefunden')]].map(([value, label]) => (
          <div key={label} className="rounded-xl border border-line bg-mist px-2 py-3">
            <div className="font-mono text-base font-bold text-ink">{value}</div>
            <div className="mt-1 text-[10px] text-muted">{label}</div>
          </div>
        ))}
      </div>
      <Caption>{t('Recorded HDFS_2k run. Warm chunks reuse Drain3 state and cached vectors. 1 / 304 comes from the separate evaluation run.', 'Aufgezeichneter HDFS_2k-Lauf. Spätere Blöcke nutzen den Drain3-Zustand und gespeicherte Vektoren. 1 / 304 stammt aus dem getrennten Evaluationslauf.')}</Caption>
    </div>
  );
}

function RankChart({ t, number }) {
  const max = ranks.at(-1).params;
  return (
    <div>
      <div className="space-y-4" role="img" aria-label={t('Trainable parameters double with each rank: 544,768 at rank 4, 1,089,536 at rank 8, 2,179,072 at rank 16.', 'Die trainierbaren Parameter verdoppeln sich mit jedem Rang: 544.768 bei Rang 4, 1.089.536 bei Rang 8, 2.179.072 bei Rang 16.')}>
        {ranks.map((row, index) => (
          <div key={row.rank} className="space-y-1.5">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-soft">r = {row.rank}</span>
              <span className="text-muted">{number(row.params)} {t('params · loss', 'Parameter · Verlust')} {number(row.loss)}</span>
            </div>
            <span className="block h-3 rounded-sm bg-tint"><Bar ratio={row.params / max} index={index} className="h-3 bg-gradient-to-r from-accent-600 to-neon-400" /></span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-mist p-3 font-mono text-[11px] text-soft">
        <span className="rounded-md border border-accent-400/30 bg-accent-400/10 px-2 py-1">{t('3 adapters', '3 Adapter')}</span>
        <span className="text-link">→</span>
        <span className="rounded-md border border-line px-2 py-1">{t('1 vLLM engine', '1 vLLM-Engine')}</span>
      </div>
      <Caption>{t('Training loss on four repeated examples, one run per rank: not a generalization result.', 'Trainingsverlust bei vier wiederholten Beispielen, ein Lauf je Rang: kein Ergebnis zur Generalisierung.')}</Caption>
    </div>
  );
}

function VerdictMeters({ t }) {
  return (
    <div>
      <div className="space-y-4">
        {verdicts.map((row, index) => (
          <div key={row.en} className="space-y-1.5">
            <div className="flex justify-between gap-3 font-mono text-[11px]">
              <span className="text-soft">{t(row.en, row.de)}</span>
              <span className="flex-none text-ink">{row.value}/{row.total}</span>
            </div>
            <span className="block h-3 rounded-sm bg-tint" role="img" aria-label={`${t(row.en, row.de)}: ${row.value} ${t('of', 'von')} ${row.total}`}><Bar ratio={row.value / row.total} index={index} className="h-3 bg-gradient-to-r from-accent-600 to-accent-400" /></span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between rounded-xl border border-good-line bg-good-bg px-4 py-3 font-mono text-[11px]">
        <span className="text-soft">{t('Forbidden requests marked compliant', 'Freigegebene verbotene Anfragen')}</span>
        <span className="text-lg font-bold text-good">0/117</span>
      </div>
      <Caption>{t('Self-hosted Qwen3.6-27B on synthetic cohorts. Verdict accuracy and answer correctness are separate measures.', 'Selbst gehostetes Qwen3.6-27B auf synthetischen Kohorten. Richtige Entscheidungen und richtige Antworten sind zwei verschiedene Größen.')}</Caption>
    </div>
  );
}

function PolicyMatrix({ t }) {
  return (
    <div>
      <table className="w-full table-fixed border-separate border-spacing-x-1.5 border-spacing-y-2 text-center font-mono text-[11px]">
        <caption className="sr-only">{t('Decision for each kind of agent action at Sentinel security levels L0 to L3', 'Entscheidung je Art der Aktion auf den Sentinel-Stufen L0 bis L3')}</caption>
        <thead>
          <tr className="align-bottom text-[10px] text-muted">
            <th scope="col" className="text-left font-normal">{t('Level', 'Stufe')}</th>
            <th scope="col" className="font-normal">{t('Protected writes', 'Geschützte Dateien')}</th>
            <th scope="col" className="font-normal">{t('Other writes', 'Andere Dateien')}</th>
            <th scope="col" className="font-normal">{t('Shell & network', 'Shell & Netzwerk')}</th>
          </tr>
        </thead>
        <tbody>
          {securityLevels.map((row) => (
            <tr key={row.level}>
              <th scope="row" className="text-left font-normal">
                <span className="block font-bold text-ink">{row.level}</span>
                <span className="block text-[10px] text-muted">{row.mode}</span>
              </th>
              {[row.protectedWrites, row.writes, row.shell].map((decision, index) => (
                <td key={index} className={`rounded-lg border px-1 py-2.5 ${decisionStyles[decision]}`}>{decision}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Caption>{t('“rule” follows the project’s own policy, which allows by default. L1 is the default level; L2 limits writes to the session scope.', '„rule“ folgt den Regeln des Projekts, die standardmäßig erlauben. L1 ist der Standard; L2 begrenzt Änderungen auf den Bereich der Sitzung.')}</Caption>
    </div>
  );
}

function FlowSteps({ project }) {
  return (
    <ol className="grid grid-cols-2 gap-3">
      {project.preview.steps.map((step, index) => (
        <li key={step.label} className="rounded-xl border border-line bg-mist p-3">
          <span className="font-mono text-[10px] text-link">0{index + 1}</span>
          <p className="mt-1 text-sm font-semibold text-ink">{step.label}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">{step.detail}</p>
        </li>
      ))}
    </ol>
  );
}

function StatList({ project }) {
  return (
    <dl className="grid gap-3">
      {project.stats.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse rounded-xl border border-line bg-mist p-4">
          <dt className="mt-1 text-[11px] text-muted">{stat.label}</dt>
          <dd className="font-mono text-lg font-bold text-ink">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ProjectEvidence({ project, language }) {
  const t = (english, german) => (language === 'de' ? german : english);
  const number = (value) => value.toLocaleString(language === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 4 });
  switch (project.card.visual) {
    case 'throughput': return <ThroughputChart t={t} />;
    case 'chunks': return <ChunkChart t={t} number={number} />;
    case 'ranks': return <RankChart t={t} number={number} />;
    case 'verdicts': return <VerdictMeters t={t} />;
    case 'policy': return <PolicyMatrix t={t} />;
    case 'flow': return project.preview ? <FlowSteps project={project} /> : <StatList project={project} />;
    case 'screenshot':
      return project.gallery?.[0] ? (
        <img src={`${BASE_URL}${project.gallery[0].src}`} alt={project.gallery[0].alt} loading="lazy" decoding="async" width="1280" height="720" className="w-full rounded-xl border border-line" />
      ) : <StatList project={project} />;
    default: return <StatList project={project} />;
  }
}
