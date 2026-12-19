export default {
  title: "Log Triage Assistant",
  subtitle: "Anomalieerkennung im Datenstrom für Systemlogs (2026)",
  tagline: "Eine Pipeline zur Loganalyse, die große Dateien als Datenstrom verarbeitet, Anomalien mit Trace-Kontext verknüpft und eine Zitatprüfung für KI-Erklärungen mitbringt. Ein KI-Modell ist noch nicht angeschlossen.",
  brief: {
    problem: "Logdateien können zu groß sein, um sie auf einmal zu laden, und eine Erklärung hilft nur, wenn es die genannten Zeilen wirklich gibt.",
    did: "Ich habe eine Pipeline gebaut, die Logs blockweise liest, Anomalien markiert und zitierte Zeilen mit der Quelle abgleichen kann.",
    found: "Sie schaffte 5.781 Zeilen pro Sekunde und brauchte 93,1 % weniger Speicher bei der Bewertung. Der Detektor selbst ist schwach: Er fand 1 von 304 markierten Anomalien, und diese Labels sind, wie sich zeigte, nicht die offiziellen. Die Zitatprüfung ist noch nicht mit KI-Texten getestet."
  },
  artifacts: {
    type: "Forschungs- und Entwicklungsartefakte",
    items: ["Streaming-Kommandozeile und NDJSON-API", "Benchmark-Berichte in Markdown, JSON und SVG", "Zitatprüfung, bereit für KI-Erklärungen"],
    links: [{ label: "README im Repository" }, { label: "Benchmark-Bericht" }, { label: "OpenAPI-Dienst" }]
  },
  architecture: `Streaming-Pipeline:
├── Einlesen: Drain3-Vorlagen im Datenstrom mit gespeichertem Zustand
├── Fenster: Begrenzte Logpuffer, zu Analyseblöcken zusammengefasst
├── Bewerten: Anomaliebewertung in Stapeln mit begrenzten Merkmalsmatrizen
├── Nachschlagen: Vektor-Cache in SQLite für wiederkehrende Vorlagen
└── Prüfen: Zitierte Zeilen müssen im Fenster stehen; noch schreibt sie kein KI-Modell`,
  stats: [{ label: "Durchsatz", value: "5.781,4 Zeilen/s" }, { label: "Gefundene markierte Anomalien", value: "1 von 304" }, { label: "Weniger Speicher", value: "93,1 %" }],
  overview: "Ein Streaming-System zur Loganalyse für verteilte Dienste. Es verbindet Drain3-Parsing, Anomaliebewertung in begrenzten Fenstern, einen dauerhaften Vektor-Cache in SQLite, FastAPI-Streaming und OpenTelemetry-Traces. Dazu kommt eine Zitatprüfung für KI-Erklärungen: Jede zitierte Zeile muss im aktiven Logfenster stehen. Ein KI-Modell ist noch nicht angeschlossen, deshalb steht ein fester Satz anstelle der Erklärung.",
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
      intro: "Die Evaluation vergleicht Anomalieerkennung, Parsingqualität und Ressourcenverbrauch auf der Stichprobe Loghub HDFS_2k. Die Anomalie-Labels sind nicht offiziell.",
      table: {
        headers: ["Bereich", "Messgröße", "Ergebnis", "Einordnung"],
        rows: [
          ["Klassifikation", "Precision / Recall / F1", "0,0417 / 0,0033 / 0,0061", "Zurückhaltender Detektor; der Recall muss besser werden"],
          ["Klassifikation", "Spezifität / Genauigkeit", "0,9864 / 0,8365", "Wenige Fehlalarme im Vergleich zum Benchmark"],
          ["Parsing", "Genauigkeit der Vorlagen", "71,43 %", "17 Drain3-Cluster gefunden"],
          ["Skalierbarkeit", "Durchsatz / Latenz", "5.781,4 Zeilen/s / 345,93 ms", "Gemessen im eingecheckten Evaluationslauf"],
          ["Ressourcen", "Spitzenspeicher", "4,04 MB", "20,22 MB je 10.000 Zeilen"],
          ["Zitatprüfung", "Zitierte Zeilen, die es gibt", "24/24", "Der Code zitiert Zeilen, die er gerade gelesen hat. Ohne KI-Modell kann das nicht scheitern"]
        ]
      }
    },
    {
      title: "Was das System kann",
      bullets: [
        "Generatorbasiertes Einlesen und begrenzte Stapel binden den Speicherbedarf an den aktiven Block statt an das ganze Log.",
        "Der gespeicherte Drain3-Zustand und ein SQLite-Vektor-Cache mit SHA-256-Schlüsseln ersparen wiederholtes Parsen und Einbetten.",
        "W3C TraceContext verbindet API-Anfragen, strukturierte JSON-Logs und Pipeline-Schritte über Trace-IDs.",
        "Die Zitatprüfung lehnt eine Erklärung ab, wenn eine zitierte Zeile nicht im aktiven Fenster steht. Sie ist für KI-Erklärungen gebaut, die noch nicht angeschlossen sind."
      ]
    },
    {
      title: "Grenzen der Evaluation",
      bullets: [
        "Die Anomalie-Labels sind nicht die offiziellen von Loghub. Eine einzige Textregel ergibt alle 1.994. Die Werte zeigen also die Übereinstimmung mit dieser Regel, nicht, wie gut der Detektor echte Fehler findet.",
        "Noch schreibt kein KI-Modell die Erklärungen. Der Code setzt einen festen Satz ein und zitiert eine Zeile, die er gerade gelesen hat. Das Ergebnis 24/24 sagt deshalb nichts über erfundene KI-Zitate aus.",
        "Der F1-Wert von 0,0061 und der Recall von 0,0033 zeigen: Die Anomalieerkennung ist ein Forschungsstand, kein einsatzreifer Detektor.",
        "Der Benchmark beruht auf dem eingecheckten Datensatz HDFS_2k und sollte mit weiteren Diensten und Logs wiederholt werden.",
        "Die 93,1 % weniger Speicher vergleichen die Bewertung in Stapeln mit der Ausgangsversion des Projekts. Sie sind keine Garantie für jeden Einsatz."
      ]
    }
  ],
  keyModules: [
    { name: "Streaming-Pipeline", desc: "Verarbeitet Logs von mehreren Gigabyte Block für Block, mit gespeicherten Drain3-Vorlagen und begrenztem Speicher." },
    { name: "Zitatprüfung", desc: "Vergleicht jede zitierte Zeilennummer mit dem Logfenster und lehnt ab, was es nicht gibt. Wartet noch auf ein KI-Modell." },
    { name: "Beobachtbarkeit", desc: "Reicht den W3C-Trace-Kontext durch FastAPI-Middleware und strukturierte Logs weiter." },
    { name: "Evaluationssuite", desc: "Exportiert Werte zu Klassifikation, Parsing, Latenz, Durchsatz, Speicher und Zitatprüfung." }
  ]
};
