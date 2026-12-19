export default {
  subtitle: "B.Tech CSE Hauptprojekt 1 · Gruppenprojekt (2025 – 2026)",
  tagline: "Eine Nachbarschafts-App für Lebensmittel und Haushaltsgegenstände: per Foto und KI inserieren, Angebote in der Nähe finden und sicher übergeben, kostenlos oder gegen Community-Punkte.",
  gallery: [
    { alt: "Ansicht zum Entdecken mit Angeboten aus der Nähe und dem Grund für einen Vorschlag", caption: "Entdecken · was in der Nachbarschaft abzugeben ist" },
    { alt: "Chat über eine Winterjacke, in dem eine Nachricht zur Prüfung zurückgehalten wurde", caption: "Chat · Nachrichten werden vor der Zustellung geprüft" },
    { alt: "Ansicht zur Übergabe mit sechsstelligem Abholcode und abgeschlossenem Tausch", caption: "Übergabe · ein Einmalcode bestätigt sie" },
    { alt: "Ansicht zur Wirkung mit vermiedenem CO₂, einem wachsenden Baum und Abzeichen", caption: "Wirkung · vermiedenes CO₂ und Abzeichen" }
  ],
  brief: {
    problem: "Gute Lebensmittel und Haushaltsgegenstände landen im Müll, obwohl jemand ein paar Straßen weiter sie brauchen könnte.",
    did: "In der Gruppe habe ich Ansichten der ersten Version gebaut. Beim Neubau 2026 kamen von mir die API, die Datenbankregeln, der KI-Dienst und die neuen Ansichten.",
    found: "Ein funktionierender Prototyp: Aus einem Foto wird ein Entwurf fürs Inserat, und ein Einmalcode bestätigt die Übergabe. Er läuft mit Demodaten, noch nicht mit einer echten Community."
  },
  video: { title: "EcoShare-Demo in einer Minute" },
  artifacts: {
    type: "Aus dem Repository",
    items: ["Expo-App, Express-API und FastAPI-ML-Dienst", "Supabase-Schema mit Row-Level Security und pgvector", "CI, wöchentlicher MLOps-Workflow und Suche nach Geheimnissen"],
    links: [{ label: "Demovideo" }, { label: "README im Repository" }]
  },
  contribution: [
    "2025: die Ansichten zum Stöbern, für Lebensmittel und andere Gratisangebote, für einzelne Angebote und für den Einstieg.",
    "Beim Neubau 2026: die Express-API, die Datenbank mit ihren Row-Level-Security-Regeln, der FastAPI-Dienst hinter den KI-Funktionen und die neuen App-Ansichten.",
    "Tests, CI, Demodaten und das Demovideo.",
    "Nachrichten, Punkte und Bildupload der ersten Version stammen von den anderen im Team."
  ],
  bottlenecks: [
    {
      challenge: "Inserieren dauert zu lange, also landet es im Müll",
      solution: "Aus einem Foto wird ein Inseratsentwurf mit Titel, Kategorie, Allergenen, Lagertipp und Haltbarkeit. Das übernehmen offene Hugging-Face-Modelle: ein gehostetes Vision-Language-Modell oder CLIP und BLIP, die kostenlos lokal laufen. Vor dem Veröffentlichen wird jedes Feld von Hand geprüft."
    },
    {
      challenge: "Übergaben zwischen Fremden brauchen Vertrauen",
      solution: "Jeder Tausch wird mit einem einmaligen 6-stelligen Abholcode bestätigt. Gespeichert wird nur sein bcrypt-Hash; er läuft ab und sperrt nach fünf Versuchen. Punkte wechseln erst den Besitz, wenn der Code stimmt, über ein doppelt geführtes Konto, dessen Einträge nie geändert werden."
    },
    {
      challenge: "KI-Funktionen dürfen die App nie blockieren",
      solution: "Alle Modellaufrufe laufen über einen ML-Dienst, der das Hugging-Face-Token verwahrt. Jeder Aufruf hat ein Zeitlimit und eine Ausweichlösung, sodass Inserate, Feed und Moderation weiterlaufen, wenn ein Modell ausfällt."
    }
  ],
  evaluationNotes: "EcoShare ist ein Gruppenprojekt für das B.Tech CSE Hauptprojekt 1. Es läuft mit Demodaten, nicht mit einer echten Community. Laut README wählte das lokale CLIP bei 14 von 14 Demofotos die richtige Kategorie. Das ist eine kleine Stichprobe, kein Genauigkeitsbenchmark.",
  readmeSections: [
    {
      title: "Funktionen",
      bullets: [
        "Foto machen, KI füllt aus: Kategorie, Beschreibung, Allergene und Lagertipps entstehen aus einem Bild.",
        "Ein persönlicher Feed, sortiert nach Interessen, Entfernung und Frische, mit Kandidaten aus pgvector-Ähnlichkeit und einem gelernten Ranking.",
        "Anfragen und Chat in Echtzeit. Jede Nachricht wird von einem Modell auf verletzende Sprache geprüft; auffällige werden zur Durchsicht zurückgehalten.",
        "Community-Punkte, die bei der Zusage reserviert und genau einmal gutgeschrieben werden, dazu die eingesparte Menge in kg CO₂e."
      ]
    },
    {
      title: "Technik",
      table: {
        headers: ["Ebene", "Technologie"],
        rows: [["App", undefined], ["API", "Node 20+, Express 5, zod, pino, helmet, Rate Limiting"], ["Daten", "Supabase: Postgres, Row-Level Security, pgvector, Storage, Realtime"], ["KI / ML", "FastAPI, Hugging Face (gehostet oder lokal), PyTorch, scikit-learn, LightGBM, MLflow"], ["Auslieferung", "Docker Compose, GitHub Actions (CI, wöchentliches MLOps, gitleaks)"]]
      }
    },
    {
      title: "Umfang und Grenzen",
      bullets: [
        "Im Team für ein B.Tech-Hauptprojekt gebaut: ein funktionierender Prototyp mit Demodaten, kein laufender Dienst.",
        "Die Qualitätsprüfungen der Modelle sind klein und informell. Das Zuverlässigkeitsabzeichen wird angezeigt, sperrt aber nie jemanden."
      ]
    }
  ],
  architecture: `Aufbau der Anwendung:
├── App: Expo-Router-Ansichten für Inserate, Feed, Chat, Punkte und Wirkung
├── API: Express-5-Dienst, der bei jeder Anfrage die Supabase-Sitzung prüft
├── Daten: Supabase Postgres mit Row-Level Security, pgvector, Storage und Realtime
└── ML-Dienst: FastAPI ruft Hugging-Face-Modelle auf, jeweils mit Zeitlimit und Ausweichlösung`,
  preview: {
    eyebrow: "SO GREIFT DIE APP INEINANDER",
    title: "Vom Foto zur sicheren Übergabe",
    note: "Überblick über den Aufbau nach der README des Repositorys.",
    steps: [
      { label: "Knipsen", detail: "Aus einem Foto wird ein Entwurf, der noch geprüft wird." },
      { label: "Entdecken", detail: "Ein Feed aus der Nähe, nach Interessen, Entfernung und Frische." },
      { label: "Anfragen", detail: "Anfrage mit einem Tipp und Echtzeit-Chat mit Sprachprüfung." },
      { label: "Übergeben", detail: "Ein einmaliger Abholcode gibt die Punkte frei." }
    ],
    capabilities: ["KI-Inserate", "pgvector-Feed", "Echtzeit-Chat", "Punktekonto", "Moderation"]
  },
  stats: [{ label: "Von der KI richtig sortierte Demofotos", value: "14 von 14" }, { label: "KI-Aufrufe", value: "Immer mit Zeitlimit + Ausweichlösung" }, { label: "Abholcode", value: "6 Ziffern · Sperre nach 5 Versuchen" }],
  overview: "Jeden Tag landen gute Lebensmittel und Haushaltsgegenstände im Müll, obwohl jemand ein paar Straßen weiter sie brauchen könnte. EcoShare, als Gruppe für das B.Tech CSE Hauptprojekt 1 gebaut, macht das Weitergeben so einfach wie ein Foto und die Übergabe verlässlich: KI entwirft das Inserat, ein sortierter Feed zeigt Angebote in der Nähe, und ein einmaliger Abholcode bestätigt jeden Tausch.",
  keyModules: [
    { name: "KI-Inserate", desc: "Vision-Language-Modelle oder lokales CLIP und BLIP machen aus einem Foto ein prüfbares Inserat." },
    { name: "Feed aus der Nähe", desc: "Kandidaten aus pgvector-Ähnlichkeit, sortiert von einem gelernten Ranking, mit einfacher Regel als Ersatz." },
    { name: "Sichere Übergabe", desc: "Gehashte Einmal-Abholcodes und ein Punktekonto, dessen Einträge nie geändert werden." },
    { name: "Vertrauen und Sicherheit", desc: "Moderation von Sprache und Bildern, Regeln zur Lebensmittelsicherheit, Meldungen und eine Liste für Admins." }
  ]
};
