export default {
  title: "vLLM gegen Hugging Face",
  subtitle: "Inferenz-Benchmark · NVIDIA Tesla T4 (2026)",
  tagline: "Reproduzierbare Notebooks, die vLLM mit PagedAttention und Hugging Face über mehrere Batchgrößen vergleichen: ein Vergleich in einer einzigen Sitzung mit aufgezeichneten Versionen, dazu frühere, erkundende Läufe.",
  brief: {
    problem: "vLLM soll Text schneller erzeugen als Hugging Face. Ich wollte wissen, wie viel schneller und ob das immer gilt.",
    did: "Ich habe dasselbe Modell mit beiden auf einer Tesla T4 laufen lassen, in einer Sitzung und mit vier Batchgrößen.",
    found: "Bei Batch 32 war vLLM 3,0-mal so schnell, bei 4 und 16 aber langsamer. Frühere Läufe ergaben 1,43-fach bis 5,06-fach: Der Vergleichswert zählt."
  },
  artifacts: {
    type: "Offene Forschungsartefakte",
    links: [{ label: "Ergebnisse aus einer Sitzung (CSV)" }, { label: "Frühere Läufe (CSV)" }, { label: "Metadaten der Läufe" }, { label: "Benchmark-Notebook" }, { label: "README im Repository" }]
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
  evaluationNotes: "In der gemeinsamen Sitzung erreichte vLLM bei Batch 32 858,60 tok/s, Hugging Face 286,29 (3,0-fach). Bei Hugging Face wurde dort auch der Prompt mitgezählt; zählt man auf beiden Seiten nur neue Tokens, sind es 3,56-fach. Je Batchgröße gibt es einen Lauf. Aus früheren Läufen stehen bei Batch 32 in der CSV-Datei 877,69 tok/s für vLLM, 173,45 tok/s für die Zeile „Hugging Face Transformers“ (5,06-fach) und 613,65 tok/s für eine eigene Zeile „Hugging Face generate()“ (1,43-fach). Das waren getrennte Sitzungen ohne festgeschriebene Versionen. Die Speicherzähler für vLLM stehen dort auf 0,0; das heißt nicht erfasst, nicht null Verbrauch. Es sind Notebook-Messungen, kein kontrollierter Serving-Benchmark.",
  readmeSections: [
    {
      title: "Ergebnisse aus einer Sitzung",
      intro: "Beide Laufzeitumgebungen liefen in einer Sitzung auf einer Tesla T4, mit aufgezeichneten Paketversionen und bis zu 64 neuen Tokens je Anfrage. Die aufgezeichneten Werte für Hugging Face zählen auch den Prompt mit; die letzten beiden Spalten rechnen nur mit neuen Tokens.",
      table: { headers: ["Batch", "HF tok/s (aufgezeichnet)", "vLLM tok/s", "vLLM / HF", "HF tok/s (neue Tokens)", "vLLM / HF (neue Tokens)"] }
    },
    {
      title: "Frühere Läufe",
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
  architecture: `So läuft eine Messung ab:
├── Prompt: Ein Prompt wird wiederholt, bis Batches mit 1, 4, 16 und 32 gefüllt sind
├── Erzeugen: Erst läuft Hugging Face generate(), dann vLLM, in derselben Sitzung auf einer Tesla T4
├── Messen: Zeit, Tokens und GPU-Speicher des Geräts werden je Batch aufgezeichnet
└── Vergleichen: Tokens pro Sekunde, wie aufgezeichnet und nur mit neuen Tokens`,
  stats: [{ label: "Tempo bei Batch 32", value: "3,0x Hugging Face" }, { label: "Schnellster Lauf", value: "858,60 tok/s" }, { label: "Batch 4 und 16", value: "Langsamer (0,55x, 0,59x)" }],
  overview: "Diese Notebooks machen den Vergleich nachvollziehbar, statt ihn auf eine einzige Zahl zu verkürzen: Qwen2.5-1.5B-Instruct läuft mit Batchgrößen von 1 bis 32 auf einer Tesla T4. In einer einzigen Sitzung erreicht vLLM bei Batch 32 858,60 tok/s, Hugging Face 286,29; bei Batch 4 und 16 ist vLLM langsamer. Frühere Läufe aus getrennten Sitzungen ergaben bei Batch 32 je nach Hugging-Face-Lauf zwischen 1,43-fach und 5,06-fach.",
  keyModules: [
    { name: "Hugging-Face-Weg", desc: "PyTorch-Modell über model.generate() mit üblicher Speicherverwaltung für den KV-Cache." },
    { name: "vLLM-Weg", desc: "vLLM-Engine mit blockweise verwaltetem KV-Speicher und Continuous Batching." }
  ]
};
