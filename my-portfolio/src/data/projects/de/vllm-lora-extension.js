export default {
  title: "LoRA-Ränge im Vergleich",
  subtitle: "Parametersparendes Fine-Tuning · Adapter-Routing (2026)",
  tagline: "Eine kleine PEFT-Studie: Sie vergleicht die LoRA-Ränge 4, 8 und 16 und bedient die gespeicherten Adapter anschließend mit LoraRequest über eine gemeinsame vLLM-Engine.",
  brief: {
    problem: "Wer jeder feinabgestimmten Version eines Modells einen eigenen GPU-Prozess gibt, braucht viel Speicher.",
    did: "Ich habe LoRA-Adapter mit den Rängen 4, 8 und 16 trainiert und alle drei über eine einzige vLLM-Engine bedient.",
    found: "Eine Engine kann für jede Anfrage den passenden Adapter wählen. Mit nur vier Trainingsbeispielen lässt sich nicht sagen, welcher Rang der beste ist."
  },
  artifacts: {
    type: "Offene Forschungsartefakte",
    items: ["Gespeicherte Adapter für die Ränge 4, 8 und 16", undefined, undefined, undefined],
    links: [{ label: "Messwerte je Rang (CSV)" }, { label: "Diagramm je Rang" }, { label: "Gespeicherte Modellausgaben" }, { label: "Trainings-Notebook" }, { label: "Serving-Notebook" }, { label: "README im Repository" }]
  },
  bottlenecks: [
    {
      challenge: "Aufwand für mehrere Adapter",
      solution: "Mehrere angepasste Modelle brauchen normalerweise je eine eigene GPU-Instanz, was den Speicherbedarf stark erhöht. Hier leitet LoraRequest von vLLM die Anfragen durch eine gemeinsame Engine mit einem Basismodell und wechselt nur die kleinen Adaptermatrizen."
    },
    {
      challenge: "Rang gegen Generalisierung",
      solution: "Verglichen wurden die Ränge 4, 8 und 16 mit 0,54 bis 2,18 Millionen trainierbaren Parametern. Das Experiment nutzte vier verschiedene Trainingsbeispiele und erfasste nur den Trainingsverlust. Über Generalisierung oder den besten Rang sagt es daher nichts aus."
    }
  ],
  evaluationNotes: "Das Trainings-Notebook wiederholt vier Beispiele je 25-mal (100 Zeilen) und trainiert jeden Rang einmal. Der Verlust ist Trainingsverlust, ohne Auswertung auf zurückgehaltenen Daten. Das vLLM-Notebook zeigt das Routing, misst aber weder Speicher noch Durchsatz oder Latenz. Auch die Ausgaben zu einem einzigen Prompt belegen weder Faktentreue noch Quellentreue.",
  readmeSections: [
    {
      title: "Ergebnisse je Rang",
      intro: "Werte aus der CSV-Datei des Repositorys. Vier selbst geschriebene Beispiele wurden je 25-mal wiederholt (100 Zeilen), jeder Rang lief einmal. Es ist also ein kleiner, erkundender Trainingsvergleich.",
      image: { alt: "Diagramme aus dem Repository: trainierbare Parameter und letzter Trainingsverlust für die LoRA-Ränge 4, 8 und 16", caption: "Diagramm aus dem Trainings-Notebook. Die Verlustwerte sind Trainingsverluste, keine Qualitätswerte auf zurückgehaltenen Daten." },
      table: { headers: ["Rang", "Trainierbare Parameter", "Trainierbar (%)", "Trainingszeit (s)", "Spitzenspeicher (GB)", "Letzter Trainingsverlust"] }
    },
    {
      title: "Beispiel mit einem Prompt",
      intro: "Eingabe: „PagedAttention stops GPU memory from being wasted when generating text.“ Die gespeicherten Ausgaben (im englischen Original) zeigen nur das Routing und sind keine kontrollierte Qualitätsbewertung.",
      table: {
        headers: ["Modell", "Gespeicherte Ausgabe"],
        rows: [["Basismodell", undefined], ["Adapter r=4", undefined], ["Adapter r=8", undefined], ["Adapter r=16", undefined]]
      }
    },
    {
      title: "Serving und Einordnung",
      bullets: [
        "Das Serving-Notebook meldet drei Adapter als LoraRequest an und wählt je Anfrage einen davon über eine gemeinsame vLLM-Engine.",
        "Die gespeicherten Adapter und Protokolle sind Projektartefakte; das Serving-Beispiel ist eine Vorführung im Notebook, kein Produktivdienst.",
        "Das Repository vergleicht Speicher, Durchsatz und Latenz nicht mit dem getrennten Laden je Adapter. Unterschiede im Trainingsverlust belegen weder Generalisierung noch einen besten Rang."
      ]
    },
    {
      title: "Nächste Schritte",
      bullets: ["Zurückgehaltene Testdaten ergänzen und die Qualität der Aufgabe messen.", "Den Vergleich der Ränge mit mehreren Seeds wiederholen.", "Das Adapter-Routing unter kontrollierter Last und mit aufgezeichneten Versionen messen."]
    }
  ],
  architecture: `Vom Training zum Adapter-Routing:
├── Training: Hugging Face TRL/PEFT mit den Rängen 4, 8 und 16 auf Qwen/Qwen2.5-1.5B-Instruct
├── Speicherung: Gespeicherte Adapter sowie Protokolle zu Parametern, Zeit, Speicher und Verlust
└── Serving: vLLM bedient mehrere Adapter in einer Engine über LoraRequest`,
  stats: [{ label: "Adapter auf einer Engine", value: "3" }, { label: "Getestete Ränge", value: "r = 4, 8, 16" }, { label: "Anteil trainierter Gewichte", value: "0,04 % bis 0,14 %" }],
  overview: "Dieses Repository verbindet zwei Experimente: einen Vergleich der Ränge für Anpassungen an q_proj und v_proj von Qwen2.5-1.5B-Instruct und eine Vorführung, wie eine einzige vLLM-Engine mehrere Adapter bedient. Die Auswertung ist bewusst klein: vier Beispiele, ein Lauf je Rang und keine zurückgehaltenen Testdaten.",
  keyModules: [
    { name: "Vergleich der LoRA-Ränge", desc: "Eingefrorenes Basismodell mit kleinen Anpassungen über PEFT und den SFTTrainer." },
    { name: "Mehrere Adapter bedienen", desc: "Adapter werden zur Laufzeit geladen und ausgewählt, ohne die Engine neu zu starten." }
  ]
};
