export default {
  id: "sib-doc",
  card: {
    categories: ["llm"],
    visual: "verdicts",
    tone: "pink",
    note: { en: "built at a hackathon with Team Epsilon Dev", de: "beim Hackathon mit Team Epsilon Dev gebaut" },
    kicker: { en: "HACKATHON · SIB/SPHN NEURAL WAVE (2026)", de: "HACKATHON · SIB/SPHN NEURAL WAVE (2026)" },
    summary: {
      en: "Research questions in, privacy-checked SPARQL out. Two open-source LLM agents translate questions over Swiss clinical knowledge graphs; a deterministic judge and privacy guard decide what may be released.",
      de: "Forschungsfragen rein, datenschutzgeprüftes SPARQL raus. Zwei Open-Source-LLM-Agenten übersetzen Fragen zu Schweizer klinischen Wissensgraphen; ein deterministischer Prüfer und ein Datenschutz-Guard entscheiden, was freigegeben wird."
    },
    part: {
      en: "retrieval data, result display, privacy controls, and CI/CD.",
      de: "Retrieval-Daten, Ergebnisanzeige, Datenschutzfunktionen und CI/CD."
    },
    chips: ["Qwen3.6-27B · vLLM", "SPARQL · rdflib", "Docker · CI/CD"]
  },
  video: { youtubeId: "6jT3EJk6Cb4", title: "SIB Doc demo" },
  title: "SIB Doc",
  subtitle: "SIB/SPHN Neural Wave Hackathon · Team Epsilon Dev (2026)",
  tagline: "Turns natural-language research questions into SPARQL over Swiss clinical knowledge graphs, then checks every query against five patient-privacy rules before release.",
  githubUrl: "https://github.com/neural-wave/ch-EpsilonDev",
  tags: ["Python", "Qwen3.6-27B (AWQ)", "vLLM", "SPARQL", "rdflib", "Docker"],
  artifacts: {
    type: "Hackathon Deliverables",
    items: [
      "Judged /nl-to-sparql API with compliance verdicts",
      "Researcher console with released aggregates",
      "Evaluation suite, model history, and failure analysis"
    ],
    links: [
      { label: "Demo video", url: "https://youtu.be/6jT3EJk6Cb4" },
      { label: "Repository README", url: "https://github.com/neural-wave/ch-EpsilonDev/blob/main/README.md" },
      { label: "Performance notes", url: "https://github.com/neural-wave/ch-EpsilonDev/blob/main/docs/PERFORMANCE.md" },
      { label: "Model history", url: "https://github.com/neural-wave/ch-EpsilonDev/blob/main/docs/MODEL_HISTORY.md" }
    ]
  },
  contribution: [
    "Backend work on the judge and on hardening the data and retrieval context.",
    "Researcher-console result features: result display, privacy controls, confirmed sharing, and a reproducibility card.",
    "CI/CD: a multi-platform container build with smoke tests, release-file checks, and publishing, plus browser and workflow tests.",
    "The operations handbook, project documentation, and demo video."
  ],
  bottlenecks: [
    {
      challenge: "A safe-looking query can hide a forbidden request",
      solution: "An intent agent reads the original question in parallel with query generation. The guard analyzes SPARQL algebra, propagates sensitivity through bindings, subqueries, and aggregates, and combines its findings with the intent flags, so a harmless-looking query cannot clear a request that asked for individual patients."
    },
    {
      challenge: "LLM-generated SPARQL that parses but answers the wrong question",
      solution: "A deterministic judge repairs unambiguous syntax, scope, and aggregation errors, then checks observed terms, class/property compatibility, variable scope, and question coverage. Specific errors feed a bounded retry; flagged requests are never retried."
    }
  ],
  evaluationNotes: "Recorded on 18 October 2026 with self-hosted Qwen3.6-27B (4-bit AWQ) on organizer-supplied synthetic cohorts. Privacy-verdict accuracy and query-answer correctness are separate measures: verdicts were 99.3% accurate on development and 100% on holdout, while 53 of 87 query answers matched the reference numbers. These are recorded evaluations, not guarantees for arbitrary questions, and the restricted terminology assets used in the evaluation are not in the public repository.",
  readmeSections: [
    {
      title: "Results at a glance",
      intro: "Recorded with self-hosted Qwen3.6-27B in 4-bit AWQ, v4 prompts, and the evaluated local context assets. Latency covers translation and checking at concurrency four and excludes database execution.",
      table: {
        headers: ["Measure", "Recorded result"],
        rows: [
          ["Privacy verdict accuracy", "99.3% development (148/149); 100% holdout (49/49)"],
          ["Forbidden requests marked compliant", "0/117 across both splits"],
          ["Query answers matching the reference numbers", "53/87, including 20/31 holdout questions"],
          ["Exact query results", "34/87"],
          ["Translation and checking latency", "7.2 s median; 20.1 s p95"]
        ]
      }
    },
    {
      title: "How a request flows",
      bullets: [
        "Validate input: normalize Unicode and whitespace, strip control characters, and reject empty or overlong text.",
        "Classify intent and generate in parallel: the intent agent returns five privacy flags while the query agent writes SPARQL from retrieved examples, schema cards, and terminology candidates.",
        "Repair and check: the deterministic judge fixes unambiguous errors and checks terms, types, scope, and coverage.",
        "Decide compliance: the guard owns the verdict; the judged API returns the query, the verdict, and total token usage, and never touches a database."
      ]
    },
    {
      title: "Evaluation limits",
      bullets: [
        "The cohorts are synthetic (2,000 patients for correctness, 100,000 for performance); their counts are evaluation data, not clinical findings.",
        "Matching numbers allow differences in labels, layout, or small rounding; only 34 of 87 answers were exact.",
        "Without the restricted 38,765-code terminology index, a public checkout starts with less context and the recorded scores may not reproduce."
      ]
    }
  ],
  architecture: `Translation & Compliance Pipeline:
├── Input: Unicode normalization, length limits, and a code-only path for greetings
├── Agents: Intent classifier and SPARQL query writer run in parallel on Qwen3.6-27B
├── Context: Local BM25 examples, schema cards, and multilingual terminology candidates
├── Judge: Deterministic repair plus term, type, scope, and coverage checks
└── Guard: SPARQL-algebra privacy analysis for five rules, with bounded retries`,
  stats: [
    { label: "Privacy verdict accuracy (holdout)", value: "100% (49/49)" },
    { label: "Forbidden requests let through", value: "0 / 117" },
    { label: "Median latency", value: "7.2 s" }
  ],
  overview: "Built with Team Epsilon Dev for the SIB/SPHN Neural Wave hackathon 2026. SIB Doc lets researchers ask questions of Swiss Personalized Health Network clinical knowledge graphs in plain language. Two open-source LLM agents translate and classify each request, a deterministic judge repairs and checks the generated SPARQL, and a privacy guard decides whether the query may be released. A separate researcher console can run compliant queries against a development database and show released aggregates.",
  keyModules: [
    { name: "Compliance Guard", desc: "Analyzes SPARQL algebra and intent flags against five patient-privacy rules; a negative verdict includes the reason." },
    { name: "Deterministic Judge", desc: "Repairs and checks generated queries, feeding specific errors back into a bounded retry." },
    { name: "Researcher Console", desc: "Question history, released aggregate tables and charts, exports, and confirmed seven-day sharing links." },
    { name: "CI/CD & Evaluation", desc: "Container smoke tests, release-file checks, and verdict and reference-query evaluations for every model change." }
  ]
};
