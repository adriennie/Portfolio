export default {
  subtitle: "Sicherheits-Firewall für KI-Coding-Agenten (2026)",
  tagline: "Ein lokales Rust-Kommandozeilenprogramm, das die nächste Aktion eines KI-Coding-Agenten gegen feste Regeln prüft, bevor sie ausgeführt wird.",
  brief: {
    problem: "KI-Coding-Agenten können mit deinen Rechten Dateien ändern und Befehle ausführen, und eine manipulierte README oder Webseite kann sie lenken.",
    did: "Ich habe ein lokales Rust-Programm gebaut, das jede Aktion vor der Ausführung gegen feste Regeln prüft und bei geschützten Dateien einen Menschen fragt.",
    found: "Feste Regeln können entscheiden, ohne ein zweites LLM, das sich täuschen ließe. Sentinel ist aber eine Schranke, keine Sandbox: Laufende Prozesse kann es nicht einsperren."
  },
  video: { title: "Sentinel-Demo in 60 Sekunden" },
  artifacts: {
    type: "Open-Source-Veröffentlichung",
    items: ["Fertige Programmdateien und ein Installationsskript", "Bedrohungsmodell, Regelreferenz und Notizen zu den Algorithmen", "JSON-Schemas für die Ausgaben von scan, audit und doctor"],
    links: [{ label: "Demovideo" }, { label: "README im Repository" }, { label: "Bedrohungsmodell" }, { label: "Regelreferenz" }, { label: "Veröffentlichungen" }]
  },
  bottlenecks: [
    {
      challenge: "Eine Prompt-Injection kann einen Agenten zu fast allem überreden",
      solution: "Kein LLM beurteilt ein anderes LLM. Entscheidungen werden in Rust aus sentinel.yml berechnet, mit fester Rangfolge: ablehnen, dann Freigabe verlangen, dann nur protokollieren, dann erlauben. Ein Risikowert kann eine Entscheidung verschärfen, aber nie lockern."
    },
    {
      challenge: "Eine freigegebene Aktion kann gegen eine andere ausgetauscht werden",
      solution: "Jedes Freigabe-Token ist per SHA-256 an genau diese Operation, ihre Argumente, Zieldateien, Sitzung und Regeln gebunden. Es läuft nach fünf Minuten ab und wird unter einer Dateisperre einmalig verbraucht. Ein geänderter zweiter Versuch braucht also eine neue Freigabe."
    },
    {
      challenge: "Stürzt ein Sicherheits-Hook ab, lässt er womöglich alles durch",
      solution: "Die Sperre für Claude Code lehnt im Zweifel ab: Fehlerhafte Eingaben, eine fehlende Sitzung oder eine beschädigte Protokollkette führen zur Ablehnung. Codex und Copilot CLI lassen bei Fehlern von sich aus alles zu. Sentinel schützt sie deshalb nur, wenn man --allow-degraded-hooks ausdrücklich setzt."
    }
  ],
  evaluationNotes: "Sentinel ist eine Regelprüfung, keine Sandbox des Betriebssystems. Auf der Standardstufe L1 folgen Shell- und Netzwerkzugriffe den Regeln des Projekts, die sie standardmäßig erlauben; erst L2 und L3 lehnen sie ganz ab. Nur die Anbindung an Claude Code lehnt im Fehlerfall ab. Die Unterstützung für Codex und Copilot CLI ist eine Vorschau.",
  readmeSections: [
    {
      title: "Sicherheitsstufen",
      intro: "Jede Stufe ist eine Untergrenze in sentinel.yml. Projektregeln dürfen strenger sein, nie lockerer.",
      table: {
        headers: ["Stufe", "Geschützte Dateien", "Andere Dateien", "Shell und Netzwerk"],
        rows: [
          ["L0 · Audit", "Protokolliert", "Erlaubt", "Projektregel, standardmäßig erlaubt"],
          ["L1 · Guarded (Standard)", "Freigabe nötig", "Erlaubt", "Projektregel, standardmäßig erlaubt"],
          ["L2 · Strict", "Freigabe nötig", "Im festgelegten Bereich erlaubt", "Abgelehnt"],
          ["L3 · Read-only", "Abgelehnt", "Abgelehnt", "Abgelehnt"]
        ]
      }
    },
    {
      title: "Was ein Scan findet",
      intro: "Aufgezeichnete Ausgabe von sentinel scan für ein kleines Demoprojekt mit zwei veralteten npm-Paketen und einem Beispiel-AWS-Schlüssel: 2 Pakete und 4 Dateien geprüft, 9 Funde.",
      table: {
        headers: ["Quelle", "Funde", "Höchster Schweregrad"],
        rows: [
          ["npm minimist 1.2.0", "2 Sicherheitshinweise", "Kritisch"],
          ["npm lodash 4.17.15", "6 Sicherheitshinweise", "Hoch"],
          ["config.py", "1 AWS-Schlüssel, in der Ausgabe geschwärzt", "Hoch"]
        ]
      }
    },
    {
      title: "Wie es getestet wird",
      bullets: [
        "Mehr als 122 Rust-Tests, dazu Formatierung und Clippy, wobei Warnungen als Fehler zählen.",
        "CI baut und testet auf Linux x64, Windows x64, Macs mit Intel und mit Apple Silicon.",
        "Die Sperre für Claude Code läuft mit dem echten Client gegen eine nachgebildete lokale Modell-API: eine erlaubte Änderung, eine abgelehnte geschützte Änderung und eine Einmalfreigabe.",
        "sentinel redteam führt nachgestellte Umgehungsversuche isoliert aus."
      ]
    },
    {
      title: "Umfang und Grenzen",
      bullets: [
        "Sentinel entscheidet vor einer Aktion, begrenzt aber keinen laufenden Prozess. Es gehört zusammen mit Containern und Versionskontrolle eingesetzt.",
        "Die Suche nach Geheimnissen erkennt bekannte Muster in Textdateien bis 1 MiB. Ein sauberer Scan beweist also nicht, dass ein Projekt keine Geheimnisse enthält.",
        "Die Erreichbarkeit von Python-Importen wird als erreichbar, unbekannt oder nicht analysiert gemeldet. Sentinel behauptet nie, ein verwundbares Paket sei unerreichbar.",
        "Die Programmdateien sind weder signiert noch notarisiert; Prüfsummen werden mitveröffentlicht."
      ]
    }
  ],
  architecture: `Entscheidungsweg vor jeder Aktion:
├── Abfangen: Ein PreToolUse-Hook erhält die Aktion, bevor der Agent sie ausführen kann
├── Prüfen: Sicherheitsstufe, Projektregeln, geschützte Pfade und Sitzungsbereich werden geprüft
├── Bewerten: Sensible Pfade, zerstörerische Operationen, Geheimnisse und CVE-Hinweise ergeben ein Risiko von 0 bis 10
├── Entscheiden: Das strengste Ergebnis gilt: ablehnen, Freigabe verlangen, nur protokollieren oder erlauben
└── Protokollieren: Die Entscheidung kommt in eine SHA-256-Hashkette, die sich später prüfen lässt`,
  stats: [{ label: "Rust-Tests" }, { label: "CI-Plattformen" }, { label: "Freigabe-Token", value: "Einmalig · 5 Min." }],
  overview: "KI-Coding-Agenten wie Claude Code, Codex und Copilot CLI können mit den Rechten der Person am Rechner Dateien ändern und Befehle ausführen. Eine manipulierte README oder Webseite kann sie lenken, und sie fügen Abhängigkeiten hinzu, ohne sie zu prüfen. Ich habe Sentinel gebaut, damit es zwischen Agent und Rechner sitzt: Es prüft jede Aktion zuerst gegen lokale Regeln, fragt bei geschützten Dateien einen Menschen, durchsucht Abhängigkeiten und Geheimnisse und führt ein Protokoll, an dem sich Manipulationen erkennen lassen.",
  keyModules: [
    { name: "Agentensperre", desc: "Hook für Claude Code, geschützte Sitzungen mit festgelegten Dateien und Einmalfreigaben." },
    { name: "Regelwerk", desc: "Prüft sentinel.yml, gleicht geschützte Pfade ab und wendet die Stufen L0 bis L3 und den Risikowert an." },
    { name: "Scanner", desc: "Prüft Dateien von Cargo, npm, uv, Poetry, requirements.txt und CycloneDX gegen OSV, mit KEV- und EPSS-Daten, und sucht nach Geheimnissen." },
    { name: "Protokollkette", desc: "Verkettetes Entscheidungsprotokoll mit externen Prüfpunkten, die Änderungen und Kürzungen sichtbar machen." }
  ]
};
