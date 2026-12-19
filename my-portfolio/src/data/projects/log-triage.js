export default {
  id: "log-triage",
  card: {
    categories: ["ml"],
    visual: "chunks",
    tone: "blue",
    note: { en: "very fast, not yet good at finding problems", de: "sehr schnell, aber findet noch zu wenig" },
    kicker: { en: "RECENT · OBSERVABILITY (2026)", de: "AKTUELL · OBSERVABILITY (2026)" },
    summary: {
      en: "Streaming anomaly detection for system logs: 5,781.4 lines/s and 93.1% less memory for scoring. The detector itself is weak: it found 1 of 304 labelled anomalies.",
      de: "Anomalieerkennung im Datenstrom für Systemlogs: 5.781,4 Zeilen/s und 93,1 % weniger Speicher bei der Bewertung. Der Detektor selbst ist schwach: Er fand 1 von 304 markierten Anomalien."
    },
    chips: ["Python · FastAPI", "OpenTelemetry", "Drain3"]
  },
  title: "Log Triage Assistant",
  subtitle: "Streaming Anomaly Detection for System Logs (2026)",
  tagline: "A log analysis pipeline that streams large files, links anomalies to their trace context, and has a citation check ready for AI explanations. No AI model is connected yet.",
  brief: {
    problem: "Log files can be too large to load at once, and an explanation only helps if the lines it points to really exist.",
    did: "I built a pipeline that reads logs in chunks, flags anomalies, and can check every cited line against the source.",
    found: "It handled 5,781 lines per second and used 93.1% less memory for scoring. The detector itself is weak: it found 1 of 304 labelled anomalies, and those labels turned out to be unofficial. The citation check hasn’t been tested on AI text yet."
  },
  githubUrl: "https://github.com/adriennie/log-triage",
  tags: ["Python", "FastAPI", "Drain3", "OpenTelemetry", "SQLite"],
  artifacts: {
    type: "Research & Engineering Artifacts",
    items: [
      "Streaming CLI and NDJSON API",
      "Benchmark reports in Markdown, JSON, and SVG",
      "Citation check, ready for AI explanations"
    ],
    links: [
      { label: "Repository README", url: "https://github.com/adriennie/log-triage/blob/main/README.md" },
      { label: "Benchmark report", url: "https://github.com/adriennie/log-triage/blob/main/reports/benchmark_report.md" },
      { label: "OpenAPI service", url: "https://github.com/adriennie/log-triage/blob/main/logtriage/api.py" }
    ]
  },
  architecture: `Streaming Triage Pipeline:
├── Parse: Streaming Drain3 templates with persistent state
├── Window: Bounded log buffers grouped into analysis blocks
├── Score: Batched anomaly scoring with bounded feature matrices
├── Retrieve: SQLite-backed vector cache for recurring templates
└── Check: Cited line numbers must exist in the window; no AI model writes them yet`,
  stats: [
    { label: "Throughput", value: "5,781.4 lines/s" },
    { label: "Labelled anomalies found", value: "1 of 304" },
    { label: "Memory reduction", value: "93.1%" }
  ],
  overview: "Built a streaming log triage system for distributed services. It combines Drain3 parsing, bounded-window anomaly scoring, persistent SQLite vector caching, FastAPI streaming endpoints, and OpenTelemetry trace propagation. It also has a citation check for AI explanations: every cited line must exist in the active log window. No AI model is connected yet, so a fixed sentence stands in for the explanation.",
  readmeSections: [
    {
      title: "Live streaming results",
      intro: "The CLI processes the Loghub HDFS_2k dataset incrementally instead of loading the full file into memory. A 2,000-line run completed in four chunks and flagged 52 anomalies; later chunks accelerated after parser state and vector representations were reused.",
      table: {
        headers: ["Run", "Dataset", "Result", "Observed detail"],
        rows: [["stream", "HDFS_2k.log", "2,000 lines / 4 chunks", "52 anomalies flagged"], ["analyze", "HDFS_2k.log", "17 templates / 24 anomalies", "344.8 ms latency"], ["eval", "HDFS_2k.log", "1,994 windows", "0.050 contamination"]]
      }
    },
    {
      title: "Empirical benchmark results",
      intro: "The evaluation suite compares anomaly classification, parsing quality, and resource use on the Loghub HDFS_2k sample. The anomaly labels are unofficial.",
      table: {
        headers: ["Category", "Metric", "Result", "Interpretation"],
        rows: [
          ["Classification", "Precision / Recall / F1", "0.0417 / 0.0033 / 0.0061", "Conservative detector; recall needs improvement"],
          ["Classification", "Specificity / Accuracy", "0.9864 / 0.8365", "Few false positives relative to the benchmark"],
          ["Parsing", "Template accuracy", "71.43%", "17 Drain3 clusters discovered"],
          ["Scalability", "Throughput / latency", "5,781.4 lines/s / 345.93 ms", "Measured on the checked-in evaluation run"],
          ["Resources", "Peak memory", "4.04 MB", "20.22 MB per 10k lines"],
          ["Citation check", "Cited lines that exist", "24/24", "The code cites lines it has just read, so this can’t fail until an AI model is connected"]
        ]
      }
    },
    {
      title: "System capabilities",
      bullets: [
        "Generator-based parsing and bounded feature batches keep memory tied to the active chunk rather than the complete log.",
        "Drain3 state persistence and a SHA-256 keyed SQLite vector cache reduce repeated parsing and embedding work.",
        "W3C TraceContext propagation connects API requests, structured JSON logs, and pipeline stages through trace IDs.",
        "The citation check rejects an explanation when a line it cites is not in the active window. It is built for AI explanations, which are not connected yet."
      ]
    },
    {
      title: "Evaluation limits",
      bullets: [
        "The anomaly labels are not the official Loghub ones. One text rule reproduces all 1,994 of them, so the scores show agreement with that rule, not how well the detector finds real faults.",
        "No AI model writes the explanations yet. The code fills in a fixed sentence and cites a line it has just read, so the 24/24 citation result says nothing about AI hallucination.",
        "The reported F1 score of 0.0061 and recall of 0.0033 show that anomaly classification is an active research result, not a production-ready detector.",
        "The benchmark is based on the checked-in HDFS_2k dataset and should be rerun across additional services and log distributions.",
        "The 93.1% memory reduction compares batched feature scoring with the project baseline; it is not a guarantee for every deployment."
      ]
    }
  ],
  keyModules: [
    { name: "Streaming Pipeline", desc: "Processes multi-gigabyte logs chunk by chunk with Drain3 template persistence and bounded memory." },
    { name: "Citation Check", desc: "Compares every cited line number with the log window and rejects ones that don’t exist. Waiting for an AI model to check." },
    { name: "Observability", desc: "Propagates W3C trace context through FastAPI middleware and structured pipeline logs." },
    { name: "Evaluation Suite", desc: "Exports classification, parsing, latency, throughput, memory, and citation-check metrics." }
  ]
};
