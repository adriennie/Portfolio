export default {
  title: "vLLM gegen Hugging Face",
  subtitle: "Inferenz-Benchmark · NVIDIA Tesla T4 (2026)",
  tagline: "Reproduzierbare Notebooks, die vLLM mit PagedAttention und zwei Hugging-Face-Wege vergleichen: über Batchgrößen, Durchsatz, Anfragerate und die aufgezeichneten Laufzeitbedingungen.",
  artifacts: {
    type: "Offene Forschungsartefakte",
    links: [{ label: "Gemeinsame Ergebnisse (CSV)" }, { label: "Metadaten der Läufe" }, { label: "Benchmark-Notebook" }, { label: "README im Repository" }]
  },
  bottlenecks: [
    {
      challenge: "Zerstückelter Speicher im KV-Cache",
      solution: "PagedAttention ordnet logische KV-Cache-Blöcke physischen GPU-Blöcken zu, statt für jede Sequenz einen zusammenhängenden Bereich zu verlangen. Dieses Projekt vergleicht die Laufzeitumgebungen, trennt den Effekt von PagedAttention aber nicht von Scheduling, Kerneln und anderen Unterschieden."
    },
    {
      challenge: "Durchsatz bei vielen gleichzeitigen Anfragen",
      solution: "Das Experiment variiert die Batchgröße und erfasst Gesamtdurchsatz, Anfragerate und Sekunden je erzeugtem Token und Anfrage. TTFT, TPOT und hohe Latenz-Perzentile werden nicht gemessen. Die Zahlen sind daher keine Aussage über Latenz im Produktivbetrieb."
    }
  ],
  evaluationNotes: "Bei Batch 32 stehen in der gemeinsamen CSV-Datei 877,69 tok/s für vLLM, 173,45 tok/s für die Zeile „Hugging Face Transformers“ (5,06-fach) und 613,65 tok/s für eine eigene Zeile „Hugging Face generate()“ (1,43-fach). Das sind verschiedene Läufe. Die PyTorch-Speicherzähler für vLLM stehen auf 0,0; das heißt nicht erfasst, nicht null Verbrauch. Versionen und Bedingungen waren nicht festgeschrieben: Es sind Notebook-Messungen, kein kontrollierter Serving-Benchmark.",
  readmeSections: [
    {
      title: "Benchmark-Ergebnisse",
      intro: "Werte aus der eingecheckten CSV-Datei, gemessen auf der Tesla T4. Die beiden Hugging-Face-Zeilen sind getrennte Läufe; 5,06-fach und 1,43-fach bei Batch 32 haben also verschiedene Vergleichswerte.",
      image: { alt: "Diagramm aus dem Repository: Durchsatz und Speicherzähler von vLLM und Hugging Face über Batchgrößen", caption: "Diagramm aus dem Repository. Die vLLM-Speicherzähler zeigen null, weil der Speicher nicht erfasst wurde; das heißt nicht, dass kein GPU-Speicher belegt war." },
      table: { headers: ["Batch", "HF Transformers tok/s", "vLLM tok/s", "vLLM / Transformers", "HF generate() tok/s", "vLLM / generate()"] }
    },
    {
      title: "Aufgabe und Umgebung",
      bullets: [
        "Modell: Qwen/Qwen2.5-1.5B-Instruct, FP16; Batchgrößen 1, 2, 4, 8, 16 und 32; bis zu 128 neue Tokens mit Greedy Decoding.",
        "Das vLLM-Notebook nutzt Engine V0, Cache-Blöcke mit 16 Tokens, Eager Execution, ein Kontextlimit von 2.048 Tokens und 80 % des GPU-Speichers.",
        "Aufgezeichnete Umgebung: Python 3.13.15, PyTorch 2.11.0+cu128, CUDA 12.8, NVIDIA Tesla T4. Das sind beobachtete Versionen, keine festgeschriebenen Anforderungen."
      ]
    },
    {
      title: "Weitere Messwerte und Hinweise zum Speicher",
      bullets: [
        "Die CSV-Datei enthält auch die Anfragerate und die Sekunden je erzeugtem Token und Anfrage. Letzteres ist keine Verteilung der Latenz je Token und enthält weder TTFT, TPOT noch P95/P99.",
        "Der höchste belegte Speicher von Hugging Face Transformers liegt je nach Batch zwischen 3,47 GB und 3,80 GB. Die Zähler für vLLM stehen bei jedem Batch auf 0,0 und sind keine gültige Messung.",
        "Für einen sinnvollen Speichervergleich braucht es eine gemeinsame Messung auf Geräteebene."
      ]
    },
    {
      title: "Einordnung und Grenzen",
      bullets: [
        "Das sind zusammengefasste Notebook-Messungen, keine Ergebnisse eines kontrollierten Serving-Benchmarks. Die Sekunden je Token und Anfrage sind keine Latenz je Token und enthalten weder TTFT, TPOT noch P95/P99.",
        "Die Hugging-Face-Ergebnisse hängen vom Lauf ab: Die zweite Zeile bei Batch 32 liegt bei 613,65 tok/s, der Vergleich mit vLLM ergibt dort also 1,43-fach statt 5,06-fach.",
        "Die vLLM-Speicherwerte stehen in den PyTorch-Zählern auf 0,0 und gelten als fehlend, nicht als echter Verbrauch. Für einen Vergleich braucht es eine Messung auf Geräteebene.",
        "Der Test trennt PagedAttention nicht von Scheduling, Kerneln und anderen Unterschieden."
      ]
    }
  ],
  architecture: `Ablauf der Messung:
├── Basismodell: Qwen/Qwen2.5-1.5B-Instruct (FP16)
├── Vergleich: Hugging Face Transformers (generate()) gegen vLLM (LLM.generate())
└── Hardware: Notebooks auf Google Colab und Kaggle mit NVIDIA Tesla T4`,
  stats: [{ label: "Größter Vorsprung vor HF Transformers", value: "5,06-facher Durchsatz" }, { label: "Höchster Durchsatz", value: "877,69 tok/s (Batch 32)" }, { label: "Hardware" }],
  overview: "Diese Notebooks machen den Vergleich nachvollziehbar, statt ihn auf eine einzige Zahl zu verkürzen: Dieselbe Aufgabe für Qwen2.5-1.5B-Instruct läuft mit Batchgrößen von 1 bis 32 auf einer Tesla T4, mit getrennten Zeilen für Transformers und generate(). Bei Batch 32 erreicht vLLM 877,69 tok/s. Wie groß der Vorsprung ist, hängt davon ab, mit welchem Hugging-Face-Weg man vergleicht.",
  keyModules: [
    { name: "Hugging-Face-Weg", desc: "PyTorch-Modell über model.generate() mit üblicher Speicherverwaltung für den KV-Cache." },
    { name: "vLLM-Weg", desc: "vLLM-Engine mit blockweise verwaltetem KV-Speicher und Continuous Batching." }
  ]
};
