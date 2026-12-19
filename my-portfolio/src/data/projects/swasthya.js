export default {
  id: "swasthya",
  card: {
    categories: ["products", "ml"],
    visual: "screenshot",
    title: "Swasthya Pharmacy Network",
    tone: "plum",
    note: { en: "our group project for local pharmacies", de: "unser Gruppenprojekt für Apotheken vor Ort" },
    kicker: { en: "B.TECH MAJOR PROJECT 2 · GROUP (2025 – 2026)", de: "B.TECH-HAUPTPROJEKT 2 · GRUPPE (2025 – 2026)" },
    summary: {
      en: "Pharmacy supply network that forecasts demand, suggests reorders, and connects pharmacies, distributors, and admins. FastAPI ML service in Docker, Supabase with row-level security.",
      de: "Apotheken-Liefernetzwerk, das Nachfrage prognostiziert, Nachbestellungen vorschlägt und Apotheken, Händler und Admins verbindet. FastAPI-ML-Dienst in Docker, Supabase mit Row-Level-Security."
    },
    part: {
      en: "the models and their API, the redesign, and the demo catalogue.",
      de: "die Modelle und ihre API, das neue Design und der Demo-Katalog."
    },
    chips: ["Expo SDK 58", "Supabase RLS", "FastAPI · Docker"]
  },
  title: "Swasthya",
  subtitle: "B.Tech CSE Major Project 2 · Group Project (2025 – 2026)",
  tagline: "Keeps neighbourhood pharmacy shelves stocked: a 7-day demand forecast flags what will run out, suggests how much to reorder, and routes one-tap orders to the pharmacy's distributor.",
  brief: {
    problem: "Neighbourhood pharmacies guess what to reorder, so a medicine someone needs today can be out of stock.",
    did: "In a group, I built the forecasting and anomaly models, the service that runs them, the redesigned screens, and the database migration.",
    found: "A working prototype that looks 7 days ahead and suggests what to reorder. It uses demo data, so I can’t say how accurate the forecasts would be in a real pharmacy."
  },
  githubUrl: "https://github.com/adriennie/swasth-app",
  tags: ["Expo SDK 58", "React Native", "TypeScript", "Supabase RLS", "FastAPI", "LightGBM", "Docker"],
  video: { youtubeId: "3o5NiLXtHKs", title: "Swasthya one-minute product demo", poster: "projects/swasthya/demo-pharmacy.jpg" },
  gallery: [
    { src: "projects/swasthya/demo-pharmacy.jpg", alt: "Pharmacy dashboard with AI reorder suggestions ranked by urgency", caption: "Pharmacy · forecast-backed reorder suggestions" },
    { src: "projects/swasthya/demo-ordering.jpg", alt: "Catalog with search, category filters, margins and a live cart", caption: "Ordering · 250-product catalog with live cart" },
    { src: "projects/swasthya/demo-distributor.jpg", alt: "Distributor order timeline with a one-time delivery code", caption: "Distributor · order lifecycle and delivery codes" },
    { src: "projects/swasthya/demo-admin.jpg", alt: "Admin network overview with an anomaly alert on an unusually large order", caption: "Admin · network overview and anomaly alerts" }
  ],
  artifacts: {
    type: "Repository Highlights",
    items: [
      "Role-based Expo Router app for pharmacies, distributors, and admins",
      "Supabase schema with row-level security, seed scripts, and demo data",
      "Dockerized FastAPI ML service, ready for a Hugging Face Space"
    ],
    links: [
      { label: "Demo video", url: "https://youtu.be/3o5NiLXtHKs" },
      { label: "Repository README", url: "https://github.com/adriennie/swasth-app/blob/main/README.md" },
      { label: "Database schema", url: "https://github.com/adriennie/swasth-app/blob/main/supabase/migrations/20261025000000_init_schema.sql" },
      { label: "ML API", url: "https://github.com/adriennie/swasth-app/tree/main/swasthya-api" }
    ]
  },
  contribution: [
    "Three model notebooks: demand forecasting, anomaly detection, and grouping demand for distributors.",
    "The FastAPI service that serves the models, and its Docker setup.",
    "The redesign of the pharmacy, distributor, and admin screens, building on the team’s first version.",
    "The database migration with its security rules, the 250-product catalogue, the demo data, and the demo video."
  ],
  bottlenecks: [
    {
      challenge: "Stockouts from guessed reorders",
      solution: "A LightGBM model behind a FastAPI service produces a 7-day demand forecast for the lowest-stock items. The dashboard ranks them by days of stock left and suggests a reorder quantity and order value."
    },
    {
      challenge: "Four roles sharing one database without leaking data",
      solution: "Postgres row-level security limits every table to its owner, mapped partners, and admins. A business's profile id is its auth user id, so ownership checks are the same across tables, and new accounts stay pending until an admin approves them."
    },
    {
      challenge: "Unusual orders slipping through",
      solution: "An Isolation Forest model in the same ML service flags unusually large orders so admins can review them before fulfilment."
    }
  ],
  evaluationNotes: "Swasthya is a group project built for B.Tech CSE Major Project 2. It is a working prototype seeded with demo data (250 products and 90 days of generated order history), not a deployed pharmacy system. The forecasts and anomaly flags come from models served by the ML API; the repository does not report forecast accuracy against real pharmacy sales.",
  readmeSections: [
    {
      title: "What each role can do",
      bullets: [
        "Pharmacy: a \"Today at a glance\" dashboard, forecast-backed reorder suggestions, inventory with batches and expiry dates, and delivery-code order tracking.",
        "Ordering: a 250-product catalog across 17 categories with search by name, salt, SKU, or manufacturer, plus price, MRP, and margin on every row.",
        "Distributor: a fulfilment hub with the order lifecycle (placed → confirmed → shipped → delivered) and one-time delivery codes.",
        "Admin: network overview, an approval queue for new businesses, pharmacy–distributor mapping, and anomaly alerts."
      ]
    },
    {
      title: "Stack",
      table: {
        headers: ["Layer", "Technology"],
        rows: [
          ["App", "Expo SDK 58, React Native 0.88, React 19, Expo Router, TypeScript"],
          ["Backend", "Supabase: Postgres, Auth, Storage, row-level security"],
          ["ML", "FastAPI, LightGBM demand forecasting, scikit-learn Isolation Forest"],
          ["Infrastructure", "Docker; Hugging Face Spaces or AWS Lambda"]
        ]
      }
    },
    {
      title: "Scope and limits",
      bullets: [
        "Demo data is generated, so dashboards show realistic shapes rather than real pharmacy behaviour.",
        "Customer-facing screens (cycle tracker, health quiz, learning content, and a rule-based assistant) share the design system but sit outside the B2B pilot scope.",
        "Forecast accuracy has not been evaluated on real sales data."
      ]
    }
  ],
  architecture: `Application Architecture:
├── App: Expo Router screens for pharmacy, distributor, and admin roles on Android, iOS, and web
├── Data: Supabase Postgres with row-level security, Auth, and Storage for product images
├── ML API: FastAPI service in Docker, deployable to a Hugging Face Space
├── Forecasting: LightGBM 7-day demand forecast drives reorder suggestions
└── Anomalies: Isolation Forest flags unusually large orders for admin review`,
  stats: [
    { label: "Catalog", value: "250 products" },
    { label: "Forecast horizon", value: "7 days" },
    { label: "Roles", value: "3 business roles + admin approval" }
  ],
  overview: "Patients walk into neighbourhood pharmacies for medicines they need today and find the shelf empty, because reorders are guessed, near-expiry batches go unnoticed, and orders still go out by phone. Swasthya, built as a group for B.Tech CSE Major Project 2, connects pharmacies, distributors, and admins in one app: the pharmacy sees what will run out before the next delivery, orders in one tap, and the distributor fulfils with a verified delivery code.",
  keyModules: [
    { name: "Reorder Intelligence", desc: "7-day LightGBM demand forecast for low-stock items, ranked by urgency with suggested quantities and order values." },
    { name: "Role-Based Access", desc: "Postgres row-level security scoped to owners, mapped partners, and admins, with admin approval for new businesses." },
    { name: "Ordering & Fulfilment", desc: "Catalog search, live cart, distributor routing, and one-time delivery codes." },
    { name: "Anomaly Review", desc: "Isolation Forest checks that surface unusually large orders on the admin dashboard." }
  ]
};
