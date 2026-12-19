export default {
  subtitle: "B.Tech CSE Hauptprojekt 2 · Gruppenprojekt (2025 – 2026)",
  tagline: "Hält die Regale von Apotheken in der Nachbarschaft gefüllt: Eine 7-Tage-Prognose zeigt, was ausgehen wird, schlägt Bestellmengen vor und schickt Bestellungen mit einem Tipp an den zuständigen Großhandel.",
  brief: {
    problem: "Apotheken in der Nachbarschaft schätzen ihre Nachbestellungen. So kann ein Medikament fehlen, das heute jemand braucht.",
    did: "In der Gruppe habe ich die Modelle für Prognose und Anomalien, den Dienst dafür, die neu gestalteten Ansichten und die Datenbankmigration gebaut.",
    found: "Ein funktionierender Prototyp, der 7 Tage vorausschaut und Nachbestellungen vorschlägt. Er nutzt Demodaten; wie genau die Prognosen in einer echten Apotheke wären, ist offen."
  },
  video: { title: "Swasthya-Produktdemo in einer Minute" },
  gallery: [
    { alt: "Apotheken-Dashboard mit KI-Bestellvorschlägen nach Dringlichkeit", caption: "Apotheke · Bestellvorschläge auf Basis der Prognose" },
    { alt: "Katalog mit Suche, Kategorien, Margen und Warenkorb", caption: "Bestellen · Katalog mit 250 Produkten und Warenkorb" },
    { alt: "Bestellverlauf im Großhandel mit einmaligem Liefercode", caption: "Großhandel · Bestellverlauf und Liefercodes" },
    { alt: "Netzwerkübersicht für Admins mit Warnung bei einer ungewöhnlich großen Bestellung", caption: "Admin · Netzwerkübersicht und Warnungen" }
  ],
  artifacts: {
    type: "Aus dem Repository",
    items: ["Expo-Router-App mit Rollen für Apotheken, Großhandel und Admins", "Supabase-Schema mit Row-Level Security, Seed-Skripten und Demodaten", "FastAPI-ML-Dienst in Docker, bereit für einen Hugging Face Space"],
    links: [{ label: "Demovideo" }, { label: "README im Repository" }, { label: "Datenbankschema" }, { label: "ML-API" }]
  },
  contribution: [
    "Drei Modell-Notebooks: Nachfrageprognose, Anomalieerkennung und das Bündeln der Nachfrage für den Großhandel.",
    "Der FastAPI-Dienst, der die Modelle bereitstellt, und sein Docker-Setup.",
    "Das neue Design der Ansichten für Apotheken, Großhandel und Admins, aufbauend auf der ersten Version des Teams.",
    "Die Datenbankmigration mit ihren Sicherheitsregeln, der Katalog mit 250 Produkten, die Demodaten und das Demovideo."
  ],
  bottlenecks: [
    {
      challenge: "Leere Regale, weil Nachbestellungen geschätzt werden",
      solution: "Ein LightGBM-Modell hinter einem FastAPI-Dienst prognostiziert die Nachfrage der nächsten 7 Tage für die knappsten Artikel. Das Dashboard sortiert sie danach, wie viele Tage der Bestand noch reicht, und schlägt Menge und Bestellwert vor."
    },
    {
      challenge: "Vier Rollen in einer Datenbank, ohne dass Daten durchsickern",
      solution: "Row-Level Security in Postgres beschränkt jede Tabelle auf die Inhaber, zugeordnete Partner und Admins. Die Profil-ID eines Betriebs ist seine Auth-ID, sodass die Prüfung überall gleich funktioniert. Neue Konten warten, bis ein Admin sie freigibt."
    },
    {
      challenge: "Ungewöhnliche Bestellungen bleiben unbemerkt",
      solution: "Ein Isolation-Forest-Modell im selben ML-Dienst markiert ungewöhnlich große Bestellungen, damit Admins sie vor der Auslieferung prüfen können."
    }
  ],
  evaluationNotes: "Swasthya ist ein Gruppenprojekt für das B.Tech CSE Hauptprojekt 2: ein funktionierender Prototyp mit Demodaten (250 Produkte und 90 Tage erzeugter Bestellverlauf), kein eingesetztes Apothekensystem. Prognosen und Warnungen stammen von Modellen der ML-API. Wie genau die Prognosen bei echten Apothekenverkäufen wären, ist im Repository nicht angegeben.",
  readmeSections: [
    {
      title: "Was jede Rolle kann",
      bullets: [
        "Apotheke: Tagesübersicht, Bestellvorschläge auf Basis der Prognose, Bestand mit Chargen und Ablaufdaten sowie Verfolgung der Lieferung per Code.",
        "Bestellen: ein Katalog mit 250 Produkten in 17 Kategorien, durchsuchbar nach Name, Wirkstoff, Artikelnummer oder Hersteller, mit Preis, Höchstpreis (MRP) und Marge je Zeile.",
        "Großhandel: eine Zentrale für den Bestellverlauf (aufgegeben → bestätigt → versendet → geliefert) mit einmaligen Liefercodes.",
        "Admin: Netzwerkübersicht, Freigabe neuer Betriebe, Zuordnung von Apotheken zum Großhandel und Warnungen bei Anomalien."
      ]
    },
    {
      title: "Technik",
      table: {
        headers: ["Ebene", "Technologie"],
        rows: [["App", undefined], ["Backend", "Supabase: Postgres, Auth, Storage, Row-Level Security"], ["ML", "FastAPI, LightGBM für die Nachfrageprognose, Isolation Forest mit scikit-learn"], ["Infrastruktur", "Docker; Hugging Face Spaces oder AWS Lambda"]]
      }
    },
    {
      title: "Umfang und Grenzen",
      bullets: [
        "Die Demodaten sind erzeugt. Die Dashboards zeigen realistische Verläufe, aber kein echtes Verhalten von Apotheken.",
        "Ansichten für Endkundinnen und Endkunden (Zykluskalender, Gesundheitsquiz, Lerninhalte und ein regelbasierter Assistent) teilen das Design, gehören aber nicht zum B2B-Pilotumfang.",
        "Die Genauigkeit der Prognosen wurde nicht mit echten Verkaufsdaten geprüft."
      ]
    }
  ],
  architecture: `Aufbau der Anwendung:
├── App: Expo-Router-Ansichten für Apotheken, Großhandel und Admins auf Android, iOS und im Web
├── Daten: Supabase Postgres mit Row-Level Security, Auth und Storage für Produktbilder
├── ML-API: FastAPI-Dienst in Docker, einsetzbar als Hugging Face Space
├── Prognose: LightGBM sagt 7 Tage Nachfrage voraus und liefert Bestellvorschläge
└── Anomalien: Isolation Forest markiert ungewöhnlich große Bestellungen für Admins`,
  stats: [{ label: "Katalog", value: "250 Produkte" }, { label: "Prognosezeitraum", value: "7 Tage" }, { label: "Rollen", value: "3 Rollen + Freigabe durch Admins" }],
  overview: "Menschen gehen in die Apotheke um die Ecke, weil sie heute ein Medikament brauchen, und das Regal ist leer: Nachbestellungen werden geschätzt, bald ablaufende Chargen fallen nicht auf, und bestellt wird noch per Telefon. Swasthya, als Gruppe für das B.Tech CSE Hauptprojekt 2 gebaut, verbindet Apotheken, Großhandel und Admins in einer App: Die Apotheke sieht, was vor der nächsten Lieferung ausgeht, bestellt mit einem Tipp, und der Großhandel liefert mit geprüftem Code.",
  keyModules: [
    { name: "Bestellvorschläge", desc: "LightGBM-Prognose über 7 Tage für knappe Artikel, nach Dringlichkeit sortiert, mit Menge und Bestellwert." },
    { name: "Zugriff nach Rollen", desc: "Row-Level Security in Postgres für Inhaber, zugeordnete Partner und Admins, mit Freigabe neuer Betriebe." },
    { name: "Bestellen und Liefern", desc: "Katalogsuche, Warenkorb, Weiterleitung an den Großhandel und einmalige Liefercodes." },
    { name: "Prüfung von Anomalien", desc: "Isolation Forest macht ungewöhnlich große Bestellungen im Admin-Dashboard sichtbar." }
  ]
};
