import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const rankData = {
  4: { params: 544768, overhead: '0.0353%', trainingSeconds: 55.50, vramGB: 6.55, loss: 2.4458 },
  8: { params: 1089536, overhead: '0.0705%', trainingSeconds: 47.83, vramGB: 4.76, loss: 2.4438 },
  16: { params: 2179072, overhead: '0.1410%', trainingSeconds: 48.55, vramGB: 4.77, loss: 2.4248 },
};

const ranks = Object.keys(rankData).map(Number);

// Qwen2.5-1.5B shapes: hidden 1536, v_proj output 256 (grouped-query attention), 28 decoder layers.
const HIDDEN = 1536;
const V_OUT = 256;
const LAYERS = 28;
const ADAPTER_COLORS = { 4: 'bg-sky-400', 8: 'bg-accent-400', 16: 'bg-amber-300' };

function LowRankSketch({ rank, t, number }) {
  const thickness = rank * 1.5;
  const perLayerQ = rank * (HIDDEN + HIDDEN);
  const perLayerV = rank * (HIDDEN + V_OUT);
  return (
    <div className="rounded-2xl border border-line bg-mist p-4">
      <div className="mb-3 font-mono text-[10px] uppercase tracking-wide text-link">W′ = W + B·A {t('on q_proj and v_proj', 'für q_proj und v_proj')}</div>
      <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[10px] text-muted" aria-hidden="true">
        <div className="flex flex-col items-center gap-1">
          <div className="grid h-24 w-24 place-items-center rounded-md border border-line bg-tint text-muted">W</div>
          <span>1536 × 1536 · {t('frozen', 'eingefroren')}</span>
        </div>
        <span className="text-lg text-link">+</span>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <motion.div className="grid h-24 place-items-center rounded-sm bg-accent-600/70 text-[9px] text-ink" animate={{ width: thickness }} transition={{ type: 'spring', stiffness: 220, damping: 22 }} />
            <span>B</span>
          </div>
          <span className="text-muted">·</span>
          <div className="flex flex-col items-center gap-1">
            <motion.div className="w-24 rounded-sm bg-neon-400/70" animate={{ height: thickness }} transition={{ type: 'spring', stiffness: 220, damping: 22 }} />
            <span>A</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-[10px] leading-relaxed text-muted">
        {LAYERS} {t('layers', 'Schichten')} × ({number(perLayerQ)} q + {number(perLayerV)} v) = <strong className="text-ink">{number(LAYERS * (perLayerQ + perLayerV))}</strong> {t('trainable parameters at', 'trainierbare Parameter bei')} r = {rank}
      </p>
    </div>
  );
}

function RoutingFlow({ adapters, t }) {
  const reducedMotion = useReducedMotion();
  const lanes = [4, 8, 16, 4, 8].slice(0, adapters);
  return (
    <div className="rounded-2xl border border-line bg-mist p-4">
      <div className="mb-3 font-mono text-[10px] uppercase tracking-wide text-link">Routing · {t(`one engine, ${adapters} LoraRequest handle${adapters > 1 ? 's' : ''}`, `eine Engine, ${adapters}× LoraRequest`)}</div>
      <div className="flex items-stretch gap-3">
        <div className="relative min-w-0 flex-1 space-y-2 overflow-hidden" aria-hidden="true">
          {lanes.map((rank, lane) => (
            <div key={lane} className="relative h-4 rounded-full bg-tint">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-muted">r={rank}</span>
              {!reducedMotion && [0, 1].map((dot) => (
                <motion.span
                  key={dot}
                  className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full ${ADAPTER_COLORS[rank]}`}
                  initial={{ left: '18%', opacity: 0 }}
                  animate={{ left: ['18%', '96%'], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: lane * 0.35 + dot * 0.9, ease: 'easeInOut' }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex w-28 flex-none flex-col justify-center rounded-xl border border-accent-400/30 bg-accent-400/10 p-2 text-center font-mono text-[10px] text-link">
          <span className="font-bold text-ink">{t('vLLM engine', 'vLLM-Engine')}</span>
          <span className="text-link">{t('one Qwen base', 'ein Qwen-Modell')}</span>
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-muted">{t('Each request names its adapter; the engine applies that adapter’s B·A on top of the shared base weights instead of loading a separate model.', 'Jede Anfrage nennt ihren Adapter. Die Engine rechnet dessen B·A auf die gemeinsamen Basisgewichte, statt ein eigenes Modell zu laden.')}</p>
    </div>
  );
}


export default function LoraPlayground({ language }) {
  const t = (english, german) => (language === 'de' ? german : english);
  const number = (value, digits = 0) => value.toLocaleString(language === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const [selectedRank, setSelectedRank] = useState(8);
  const [concurrentAdapters, setConcurrentAdapters] = useState(3);
  const current = rankData[selectedRank];
  const aggregateParams = number((current.params * concurrentAdapters) / 1000000, 2);

  return (
    <div className="min-w-0 space-y-6 rounded-3xl border border-line bg-surface p-4 shadow-2xl backdrop-blur-xl sm:p-7">
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-link">{t('Interactive PEFT replay', 'PEFT zum Ausprobieren')}</span>
          <h3 className="text-lg font-bold text-ink sm:text-xl">{t('Rank ablation → shared-engine routing', 'Vom Rangvergleich zum Routing in einer Engine')}</h3>
          <p className="max-w-2xl text-[11px] leading-relaxed text-muted">
            {t('Recorded Qwen2.5-1.5B-Instruct training metrics for three LoRA ranks, paired with the repository’s LoraRequest serving demonstration.', 'Aufgezeichnete Trainingswerte von Qwen2.5-1.5B-Instruct für drei LoRA-Ränge, dazu die LoraRequest-Vorführung aus dem Repository.')}
          </p>
        </div>
        <div className="w-fit rounded-xl border border-accent-500/30 bg-accent-600/10 px-3 py-2 font-mono text-xs text-link">
          {concurrentAdapters} {t('adapters', 'Adapter')} · <strong className="text-ink">{t('1 base engine', '1 Engine')}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-soft">
            <span>{t('LoRA rank', 'LoRA-Rang')}</span>
            <span className="rounded-lg border border-accent-500/30 bg-mist px-2.5 py-1 font-bold text-link">r = {selectedRank}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ranks.map((rank) => (
              <button key={rank} type="button" onClick={() => setSelectedRank(rank)} className={`rounded-xl border py-2 text-xs font-mono font-bold transition-all ${selectedRank === rank ? 'border-accent-400 bg-gradient-to-r from-accent-600 to-neon-600 text-white shadow-lg shadow-accent-500/20' : 'border-line bg-mist text-muted hover:border-accent-500/40'}`}>
                {t('Rank', 'Rang')} {rank}
              </button>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-muted">{t('Trainable q_proj and v_proj updates on a frozen base model. The notebook repeats four unique examples 25 times.', 'Trainierbare Anpassungen an q_proj und v_proj auf einem eingefrorenen Basismodell. Das Notebook wiederholt vier Beispiele je 25-mal.')}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-soft">
            <label htmlFor="lora-adapter-count">{t('Adapters routed through one engine', 'Adapter in einer Engine')}</label>
            <span className="rounded-lg border border-accent-500/30 bg-mist px-2.5 py-1 font-bold text-link">{concurrentAdapters}x</span>
          </div>
          <input id="lora-adapter-count" type="range" min="1" max="5" step="1" value={concurrentAdapters} onChange={(event) => setConcurrentAdapters(Number(event.target.value))} className="mt-3 h-2 w-full cursor-pointer accent-accent-500" />
          <div className="flex justify-between text-[10px] font-mono text-muted">
            {[1, 2, 3, 4, 5].map((count) => <button key={count} type="button" onClick={() => setConcurrentAdapters(count)} className={concurrentAdapters === count ? 'font-bold text-link' : 'transition-colors hover:text-link'}>{count}x</button>)}
          </div>
        </div>
      </div>

      <LowRankSketch rank={selectedRank} t={t} number={number} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-mist p-4">
          <div className="text-[10px] font-mono uppercase tracking-wide text-muted">{t('Trainable parameters', 'Trainierbare Parameter')}</div>
          <div className="mt-2 font-mono text-lg font-bold text-ink">{number(current.params)}</div>
          <div className="mt-1 text-[10px] font-mono text-link">{t(`${current.overhead} of base model`, `${current.overhead.replace('.', ',').replace('%', ' %')} des Basismodells`)}</div>
        </div>
        <div className="rounded-2xl border border-line bg-mist p-4">
          <div className="text-[10px] font-mono uppercase tracking-wide text-muted">{t('Loaded adapter parameters', 'Geladene Adapterparameter')}</div>
          <div className="mt-2 font-mono text-lg font-bold text-ink">{aggregateParams}{t('M', ' Mio.')}</div>
          <div className="mt-1 text-[10px] font-mono text-link">{t(`Derived for ${concurrentAdapters} routed adapters`, `Berechnet für ${concurrentAdapters} Adapter`)}</div>
        </div>
        <div className="rounded-2xl border border-line bg-mist p-4">
          <div className="text-[10px] font-mono uppercase tracking-wide text-muted">{t('Recorded rank', 'Gemessen bei Rang')} {selectedRank}</div>
          <div className="mt-2 font-mono text-lg font-bold text-ink">{number(current.trainingSeconds, 2)} s · {number(current.vramGB, 2)} GB</div>
          <div className="mt-1 text-[10px] font-mono text-link">{t('Training loss', 'Trainingsverlust')} {number(current.loss, 4)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-muted sm:grid-cols-[1.15fr_0.85fr]">
        <RoutingFlow adapters={concurrentAdapters} t={t} />
        <div className="rounded-2xl border border-warn-line bg-warn-bg p-4">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-warn">{t('Evaluation boundary', 'Grenze der Auswertung')}</div>
          <p>{t('Training loss and one-prompt outputs do not establish generalization, factuality, or a best rank. Serving throughput was not benchmarked.', 'Trainingsverlust und Ausgaben zu einem Prompt belegen weder Generalisierung noch Faktentreue oder einen besten Rang. Der Durchsatz im Betrieb wurde nicht gemessen.')}</p>
        </div>
      </div>
    </div>
  );
}
