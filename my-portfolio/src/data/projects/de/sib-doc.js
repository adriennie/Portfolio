export default {
  subtitle: "Neural Wave Hackathon, 2. Ausgabe · SIB/SPHN-Challenge · Team Epsilon Dev (2026)",
  tagline: "Übersetzt Forschungsfragen in natürlicher Sprache in SPARQL für Schweizer klinische Wissensgraphen und prüft jede Abfrage vor der Freigabe gegen fünf Datenschutzregeln.",
  brief: {
    problem: "Forschende möchten klinische Wissensgraphen in Alltagssprache befragen, ohne dass eine Abfrage je einzelne Patientendaten preisgibt.",
    did: "Im Dreierteam habe ich am Daten-Retrieval, an Prüfungen in Judge und Datenschutz-Guard, an der Ergebnisanzeige und an CI/CD gearbeitet.",
    found: "Alle 49 Datenschutzentscheidungen im Holdout waren richtig, und keine von 117 verbotenen Anfragen kam durch. Nur 53 von 87 Antworten entsprachen den Referenzzahlen."
  },
  video: { title: "SIB-Doc-Demo" },
  artifacts: {
    type: "Ergebnisse des Hackathons",
    items: [
      "Bewertete API /nl-to-sparql mit Compliance-Entscheidungen",
      "Konsole für Forschende mit freigegebenen Aggregaten",
      "Evaluationssuite, Modellhistorie und Fehleranalyse"
    ],
    links: [{ label: "Demovideo" }, { label: "README im Repository" }, { label: "Notizen zur Leistung" }, { label: "Modellhistorie" }]
  },
  contribution: [
    "Prüfungen im Judge und im Datenschutz-Guard, mit Tests für beide.",
    "Daten- und Kontext-Retrieval: Suche nach Schema, Terminologie und Beispielen, mit Tests und einem Retrieval-Benchmark.",
    "Ergebnisfunktionen der Konsole: Ergebnisanzeige, Datenschutzfunktionen, bestätigtes Teilen und eine Karte zur Reproduzierbarkeit.",
    "CI/CD: Container-Build für mehrere Plattformen mit Smoke-Tests, Prüfung der Release-Dateien und Veröffentlichung, dazu Browser- und Workflow-Tests.",
    "Betriebshandbuch, Projektdokumentation und Demovideo."
  ],
  bottlenecks: [
    {
      challenge: "Eine harmlos wirkende Abfrage kann eine verbotene Anfrage verbergen",
      solution: "Ein Intent-Agent liest die ursprüngliche Frage, während parallel die Abfrage entsteht. Der Guard analysiert die SPARQL-Algebra, verfolgt sensible Daten durch Bindings, Unterabfragen und Aggregate und verbindet das mit den Intent-Flags. So kann eine harmlos wirkende Abfrage keine Anfrage freigeben, die nach einzelnen Patientinnen und Patienten fragt."
    },
    {
      challenge: "Vom LLM erzeugtes SPARQL, das gültig ist, aber die falsche Frage beantwortet",
      solution: "Ein deterministischer Judge repariert eindeutige Fehler bei Syntax, Gültigkeitsbereich und Aggregation. Danach prüft er verwendete Begriffe, die Passung von Klassen und Eigenschaften, Variablen und ob die Frage abgedeckt ist. Konkrete Fehler fließen in einen begrenzten zweiten Versuch ein; markierte Anfragen werden nie wiederholt."
    }
  ],
  evaluationNotes: "Gemessen am 18. Oktober 2026 mit selbst gehostetem Qwen3.6-27B (4-Bit-AWQ) auf synthetischen Kohorten der Veranstalter. Die Genauigkeit der Datenschutzentscheidungen und die Korrektheit der Antworten sind zwei verschiedene Größen: Die Entscheidungen waren auf den Entwicklungsdaten zu 99,3 % und auf den Holdout-Daten zu 100 % richtig, während 53 von 87 Antworten mit den Referenzzahlen übereinstimmten. Das sind gemessene Werte, keine Garantie für beliebige Fragen. Die zugangsbeschränkten Terminologiedaten der Evaluation liegen nicht im öffentlichen Repository.",
  readmeSections: [
    {
      title: "Ergebnisse auf einen Blick",
      intro: "Gemessen mit selbst gehostetem Qwen3.6-27B in 4-Bit-AWQ, v4-Prompts und den lokalen Kontextdaten der Evaluation. Die Latenz umfasst Übersetzung und Prüfung bei vier parallelen Anfragen, nicht die Ausführung in der Datenbank.",
      table: {
        headers: ["Messgröße", "Ergebnis"],
        rows: [
          ["Genauigkeit der Datenschutzentscheidungen", "99,3 % Entwicklung (148/149); 100 % Holdout (49/49)"],
          ["Verbotene Anfragen, die freigegeben wurden", "0/117 über beide Datensätze"],
          ["Antworten, die den Referenzzahlen entsprechen", "53/87, davon 20/31 Holdout-Fragen"],
          ["Exakt gleiche Abfrageergebnisse", "34/87"],
          ["Latenz für Übersetzung und Prüfung", "7,2 s Median; 20,1 s p95"]
        ]
      }
    },
    {
      title: "Der Weg einer Anfrage",
      bullets: [
        "Eingabe prüfen: Unicode und Leerzeichen vereinheitlichen, Steuerzeichen entfernen, leere oder zu lange Texte ablehnen.",
        "Intent bestimmen und parallel erzeugen: Der Intent-Agent liefert fünf Datenschutz-Flags, während der Abfrage-Agent SPARQL aus gefundenen Beispielen, Schemakarten und Terminologievorschlägen schreibt.",
        "Reparieren und prüfen: Der deterministische Judge behebt eindeutige Fehler und prüft Begriffe, Typen, Gültigkeitsbereich und Abdeckung.",
        "Über die Freigabe entscheiden: Der Guard trifft die Entscheidung. Die bewertete API liefert Abfrage, Entscheidung und Tokenverbrauch und greift nie auf eine Datenbank zu."
      ]
    },
    {
      title: "Grenzen der Evaluation",
      bullets: [
        "Die Kohorten sind synthetisch (2.000 Personen für die Korrektheit, 100.000 für die Leistung). Ihre Zahlen sind Testdaten, keine klinischen Erkenntnisse.",
        "Übereinstimmende Zahlen erlauben Unterschiede bei Beschriftung, Aufbau oder kleinen Rundungen; nur 34 von 87 Antworten waren exakt.",
        "Ohne den zugangsbeschränkten Terminologieindex mit 38.765 Codes startet eine öffentliche Kopie mit weniger Kontext, und die Werte lassen sich möglicherweise nicht reproduzieren."
      ]
    }
  ],
  architecture: `Pipeline für Übersetzung und Compliance:
├── Eingabe: Unicode-Normalisierung, Längenlimits und ein Weg ohne Modell für Begrüßungen
├── Agenten: Intent-Klassifikation und SPARQL-Erzeugung laufen parallel auf Qwen3.6-27B
├── Kontext: Lokale BM25-Beispiele, Schemakarten und mehrsprachige Terminologievorschläge
├── Judge: Deterministische Reparatur sowie Prüfung von Begriffen, Typen, Gültigkeitsbereich und Abdeckung
└── Guard: Datenschutzanalyse der SPARQL-Algebra für fünf Regeln, mit begrenzten Wiederholungen`,
  stats: [
    { label: "Richtige Datenschutzentscheidungen (Holdout)", value: "100 % (49/49)" },
    { label: "Durchgelassene verbotene Anfragen" },
    { label: "Latenz (Median)", value: "7,2 s" }
  ],
  overview: "Entstanden mit dem Team Epsilon Dev für die SIB/SPHN-Challenge bei der zweiten Ausgabe des Neural Wave Hackathon im Oktober 2026 in Lugano. Mit SIB Doc stellen Forschende Fragen an die klinischen Wissensgraphen des Swiss Personalized Health Network in Alltagssprache. Zwei Open-Source-LLM-Agenten übersetzen und klassifizieren jede Anfrage, ein deterministischer Judge repariert und prüft das erzeugte SPARQL, und ein Datenschutz-Guard entscheidet, ob die Abfrage freigegeben wird. Eine eigene Konsole kann zulässige Abfragen auf einer Entwicklungsdatenbank ausführen und freigegebene Aggregate anzeigen.",
  keyModules: [
    { name: "Compliance-Guard", desc: "Prüft SPARQL-Algebra und Intent-Flags gegen fünf Datenschutzregeln; eine Ablehnung nennt den Grund." },
    { name: "Deterministischer Judge", desc: "Repariert und prüft erzeugte Abfragen und gibt konkrete Fehler in einen begrenzten zweiten Versuch." },
    { name: "Konsole für Forschende", desc: "Frageverlauf, freigegebene Tabellen und Diagramme, Exporte und bestätigte Links, die sieben Tage gelten." },
    { name: "CI/CD und Evaluation", desc: "Container-Smoke-Tests, Prüfung der Release-Dateien sowie Evaluation von Entscheidungen und Referenzabfragen bei jedem Modellwechsel." }
  ]
};
