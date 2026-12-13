export default {
  title: "Log Triage Assistant",
  subtitle: "Anomalieerkennung im Datenstrom und vertrauenswürdige KI (2026)",
  tagline: "Eine Pipeline zur Loganalyse, die große Dateien als Datenstrom verarbeitet, Anomalien mit Trace-Kontext verknüpft und jedes KI-Zitat mit den Quellzeilen abgleicht.",
  artifacts: {
    type: "Forschungs- und Entwicklungsartefakte",
    items: ["Streaming-Kommandozeile und NDJSON-API", "Benchmark-Berichte in Markdown, JSON und SVG", "Sicherheitsprüfung der Zitate"],
    links: [{ label: "README im Repository" }, { label: "Benchmark-Bericht" }, { label: "OpenAPI-Dienst" }]
  },
  architecture: `Streaming-Pipeline:
├── Einlesen: Drain3-Vorlagen im Datenstrom mit gespeichertem Zustand
├── Fenster: Begrenzte Logpuffer, zu Analyseblöcken zusammengefasst
├── Bewerten: Anomaliebewertung in Stapeln mit begrenzten Merkmalsmatrizen
├── Nachschlagen: Vektor-Cache in SQLite für wiederkehrende Vorlagen
└── Absichern: Prüfung der Zitate mit W3C-Trace-Verknüpfung`,
  stats: [{ label: "Durchsatz", value: "5.781,4 Zeilen/s" }, { label: "Erfundene Zitate", value: "0,00 %" }, { label: "Weniger Speicher", value: "93,1 %" }],
  overview: "Ein Streaming-System zur Loganalyse für verteilte Dienste. Es verbindet Drain3-Parsing, Anomaliebewertung in begrenzten Fenstern, einen dauerhaften Vektor-Cache in SQLite, FastAPI-Streaming und OpenTelemetry-Traces. Zitate gelten als Sicherheitsgrenze: Jede zitierte Zeile wird mit dem aktiven Logfenster abgeglichen, bevor eine Erklärung akzeptiert wird.",
  readmeSections: [
    {
      title: "Ergebnisse im Datenstrom",
      intro: "Das Programm verarbeitet den Datensatz Loghub HDFS_2k schrittweise, statt die ganze Datei in den Speicher zu laden. Ein Lauf über 2.000 Zeilen war nach vier Blöcken fertig und markierte 52 Anomalien. Spätere Blöcke waren schneller, weil Parserzustand und Vektoren wiederverwendet wurden.",
      table: {
        headers: ["Lauf", "Datensatz", "Ergebnis", "Beobachtung"],
        rows: [["stream", "HDFS_2k.log", "2.000 Zeilen / 4 Blöcke", "52 Anomalien markiert"], ["analyze", "HDFS_2k.log", "17 Vorlagen / 24 Anomalien", "344,8 ms Latenz"], ["eval", "HDFS_2k.log", "1.994 Fenster", "Kontamination 0,050"]]
      }
    },
    {
      title: "Benchmark-Ergebnisse",
      intro: "Die Evaluation vergleicht Anomalieerkennung, Parsingqualität, Ressourcenverbrauch und Zitatsicherheit mit dem Loghub-HDFS-Benchmark.",
      table: {
        headers: ["Bereich", "Messgröße", "Ergebnis", "Einordnung"],
        rows: [
          ["Klassifikation", "Precision / Recall / F1", "0,0417 / 0,0033 / 0,0061", "Zurückhaltender Detektor; der Recall muss besser werden"],
          ["Klassifikation", "Spezifität / Genauigkeit", "0,9864 / 0,8365", "Wenige Fehlalarme im Vergleich zum Benchmark"],
          ["Parsing", "Genauigkeit der Vorlagen", "71,43 %", "17 Drain3-Cluster gefunden"],
          ["Skalierbarkeit", "Durchsatz / Latenz", "5.781,4 Zeilen/s / 345,93 ms", "Gemessen im eingecheckten Evaluationslauf"],
          ["Ressourcen", "Spitzenspeicher", "4,04 MB", "20,22 MB je 10.000 Zeilen"],
          ["Vertrauenswürdige KI", "Rate erfundener Zitate", "0,00 %", "24/24 Zitate bestätigt; Konfidenz 1,0000"]
        ]
      }
    },
    {
      title: "Was das System kann",
      bullets: [
        "Generatorbasiertes Einlesen und begrenzte Stapel binden den Speicherbedarf an den aktiven Block statt an das ganze Log.",
        "Der gespeicherte Drain3-Zustand und ein SQLite-Vektor-Cache mit SHA-256-Schlüsseln ersparen wiederholtes Parsen und Einbetten.",
        "W3C TraceContext verbindet API-Anfragen, strukturierte JSON-Logs und Pipeline-Schritte über Trace-IDs.",
        "Die Zitatprüfung lehnt Erklärungen ab, wenn genannte Zeilen im aktiven Fenster nicht vorkommen."
      ]
    },
    {
      title: "Grenzen der Evaluation",
      bullets: [
        "Der F1-Wert von 0,0061 und der Recall von 0,0033 zeigen: Die Anomalieerkennung ist ein Forschungsstand, kein einsatzreifer Detektor.",
        "Der Benchmark beruht auf dem eingecheckten Datensatz HDFS_2k und sollte mit weiteren Diensten und Logs wiederholt werden.",
        "Die 93,1 % weniger Speicher vergleichen die Bewertung in Stapeln mit der Ausgangsversion des Projekts. Sie sind keine Garantie für jeden Einsatz."
      ]
    }
  ],
  keyModules: [
    { name: "Streaming-Pipeline", desc: "Verarbeitet Logs von mehreren Gigabyte Block für Block, mit gespeicherten Drain3-Vorlagen und begrenztem Speicher." },
    { name: "Zitatsicherheit", desc: "Prüft jede zitierte Quellzeile und liefert ein strukturiertes Prüfergebnis, bevor eine Erklärung ausgegeben wird." },
    { name: "Beobachtbarkeit", desc: "Reicht den W3C-Trace-Kontext durch FastAPI-Middleware und strukturierte Logs weiter." },
    { name: "Evaluationssuite", desc: "Exportiert Werte zu Klassifikation, Parsing, Latenz, Durchsatz, Speicher und Zitatsicherheit." }
  ]
};
