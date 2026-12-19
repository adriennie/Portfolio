export default {
  id: "sentinel",
  card: {
    categories: ["llm", "products"],
    visual: "policy",
    title: "Sentinel",
    tone: "violet",
    note: { en: "a bouncer for coding agents", de: "ein Türsteher für Coding-Agenten" },
    kicker: { en: "AI AGENT SECURITY · RUST CLI (2026)", de: "KI-AGENTEN-SICHERHEIT · RUST-CLI (2026)" },
    summary: {
      en: "A local firewall for AI coding agents. Sentinel checks file writes, shell commands, and network calls against a written policy before they run, then allows them, denies them, or waits for a human to approve.",
      de: "Eine lokale Firewall für KI-Coding-Agenten. Sentinel prüft Dateiänderungen, Shell-Befehle und Netzwerkzugriffe vor der Ausführung anhand einer festen Richtlinie und erlaubt sie, lehnt sie ab oder wartet auf eine menschliche Freigabe."
    },
    chips: ["Rust", "Claude Code hooks", "OSV · SARIF"]
  },
  video: { youtubeId: "HKS-hIDk2bo", title: "Sentinel 60-second demo" },
  title: "Sentinel",
  subtitle: "Pre-Action Security Firewall for AI Coding Agents (2026)",
  tagline: "A local-first Rust CLI that checks what an AI coding agent is about to do against a deterministic policy, before it happens.",
  brief: {
    problem: "AI coding agents can edit files and run commands with your privileges, and a poisoned README or web page can steer them.",
    did: "I built a local Rust tool that checks each action against a written policy before it runs, and asks a human when a protected file is involved.",
    found: "Fixed rules can make the decision, with no second LLM to fool. But Sentinel is a gate, not a sandbox: it can’t contain a process that is already running."
  },
  githubUrl: "https://github.com/adriennie/Sentinel-cli",
  tags: ["Rust", "Claude Code", "OSV", "CISA KEV / EPSS", "SARIF 2.1.0", "GitHub Actions"],
  artifacts: {
    type: "Open-Source Release",
    items: [
      "Prebuilt binaries and an install script",
      "Threat model, policy reference, and algorithm notes",
      "JSON schemas for scan, audit, and doctor output"
    ],
    links: [
      { label: "Demo video", url: "https://youtu.be/HKS-hIDk2bo" },
      { label: "Repository README", url: "https://github.com/adriennie/Sentinel-cli/blob/main/README.md" },
      { label: "Threat model", url: "https://github.com/adriennie/Sentinel-cli/blob/main/docs/threat-model.md" },
      { label: "Policy reference", url: "https://github.com/adriennie/Sentinel-cli/blob/main/docs/policy-reference.md" },
      { label: "Releases", url: "https://github.com/adriennie/sentinel-releases/releases" }
    ]
  },
  bottlenecks: [
    {
      challenge: "A prompt injection can talk an agent into almost anything",
      solution: "No LLM judges another LLM. Decisions are computed in Rust from sentinel.yml with a fixed precedence: deny, then require approval, then log only, then allow. A risk score can tighten a decision but never loosen it."
    },
    {
      challenge: "An approved action can be swapped for a different one",
      solution: "Each approval token is bound by SHA-256 to the exact operation, arguments, target files, session, and policy. It expires after five minutes and is consumed once under a file lock, so a changed retry needs a new approval."
    },
    {
      challenge: "A security hook that crashes can wave everything through",
      solution: "The Claude Code gate fails closed: malformed input, a missing session, or a broken audit chain is denied. Codex and Copilot CLI fail open upstream, so Sentinel refuses to guard them unless the user passes --allow-degraded-hooks."
    }
  ],
  evaluationNotes: "Sentinel is a policy gate, not an operating-system sandbox. At the default level, L1, shell and network calls follow the project's own rules, which allow by default; only L2 and L3 deny them outright. Claude Code is the only integration that fails closed. Codex and Copilot CLI support is a preview.",
  readmeSections: [
    {
      title: "Security levels",
      intro: "Each level is a floor set in sentinel.yml. Project rules can be stricter than the floor, never looser.",
      table: {
        headers: ["Level", "Protected writes", "Other writes", "Shell and network"],
        rows: [
          ["L0 · Audit", "Logged", "Allowed", "Project rule, allowed by default"],
          ["L1 · Guarded (default)", "Need approval", "Allowed", "Project rule, allowed by default"],
          ["L2 · Strict", "Need approval", "Allowed within scope", "Denied"],
          ["L3 · Read-only", "Denied", "Denied", "Denied"]
        ]
      }
    },
    {
      title: "What a scan finds",
      intro: "Recorded output from sentinel scan on a small demo project with two outdated npm packages and an example AWS key: 2 packages and 4 files checked, 9 findings.",
      table: {
        headers: ["Source", "Findings", "Highest severity"],
        rows: [
          ["npm minimist 1.2.0", "2 advisories", "Critical"],
          ["npm lodash 4.17.15", "6 advisories", "High"],
          ["config.py", "1 AWS key, redacted in the output", "High"]
        ]
      }
    },
    {
      title: "How it is tested",
      bullets: [
        "More than 122 Rust tests, plus formatting and Clippy checks with warnings treated as errors.",
        "CI builds and tests on Linux x64, Windows x64, Intel Mac, and Apple Silicon.",
        "The Claude Code gate is exercised with the real client against a synthetic local model API: an allowed edit, a denied protected edit, and a single-use approval.",
        "sentinel redteam runs synthetic policy-bypass attempts in isolation."
      ]
    },
    {
      title: "Scope and limits",
      bullets: [
        "It decides before an action runs but does not contain a process once it is running. Pair it with containers and version control.",
        "Secrets scanning matches known patterns in text files up to 1 MiB, so a clean scan does not prove a project has no secrets.",
        "Python import reachability reports reachable, unknown, or not analyzed. It never claims a vulnerable package is unreachable.",
        "Release binaries are unsigned and not notarized; checksums are published with them."
      ]
    }
  ],
  architecture: `Pre-Action Decision Path:
├── Intercept: A PreToolUse hook receives the action before the agent can run it
├── Evaluate: Security floor, project rules, protected paths, and session scope are checked
├── Score: Path sensitivity, destructive operations, secrets, and CVE evidence give a 0–10 risk
├── Decide: The strictest result wins: deny, require approval, log only, or allow
└── Record: The decision is appended to a SHA-256 hash chain that can be verified later`,
  stats: [
    { label: "Rust tests", value: "122+" },
    { label: "CI platforms", value: "4" },
    { label: "Approval token", value: "Single use · 5 min" }
  ],
  overview: "AI coding agents such as Claude Code, Codex, and Copilot CLI can edit files and run commands with the developer's own privileges. A poisoned README or web page can steer them, and they add dependencies without checking them. I built Sentinel to sit between the agent and the machine: it evaluates each action against a local policy first, asks a human when a protected file is involved, scans dependencies and secrets, and keeps a tamper-evident record of every decision.",
  keyModules: [
    { name: "Agent Gate", desc: "Claude Code hook, guarded sessions with a file scope, and single-use approval tokens." },
    { name: "Policy Engine", desc: "Validates sentinel.yml, matches protected paths, and applies the L0–L3 floors and risk score." },
    { name: "Scanner", desc: "Checks Cargo, npm, uv, Poetry, requirements.txt, and CycloneDX files against OSV, with KEV and EPSS data, plus secrets." },
    { name: "Audit Chain", desc: "Hash-chained decision log with external checkpoints that reveal edits and truncation." }
  ]
};
