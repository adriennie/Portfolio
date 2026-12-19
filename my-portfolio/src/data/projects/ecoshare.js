export default {
  id: "ecoshare",
  card: {
    categories: ["products", "ml"],
    visual: "flow",
    tone: "green",
    note: { en: "our group project: snap it, share it", de: "unser Gruppenprojekt: knipsen und teilen" },
    kicker: { en: "B.TECH MAJOR PROJECT 1 · GROUP (2025 – 2026)", de: "B.TECH-HAUPTPROJEKT 1 · GRUPPE (2025 – 2026)" },
    summary: {
      en: "Neighbourhood sharing app that keeps food and household items out of the bin: AI drafts a listing from a photo, a pgvector feed finds what's nearby, and a one-time pickup code makes the handover safe.",
      de: "Nachbarschafts-App, die Lebensmittel und Haushaltsgegenstände vor dem Müll bewahrt: KI erstellt Inserate aus einem Foto, ein pgvector-Feed findet Angebote in der Nähe, ein Einmal-Abholcode sichert die Übergabe."
    },
    part: {
      en: "the browsing screens in 2025, then the 2026 rebuild of the API, database, and AI service.",
      de: "2025 die Stöberansichten, 2026 der Neubau von API, Datenbank und KI-Dienst."
    },
    chips: ["Expo SDK 58", "Express · Supabase", "FastAPI · Hugging Face"]
  },
  title: "EcoShare",
  subtitle: "B.Tech CSE Major Project 1 · Group Project (2025 – 2026)",
  tagline: "A neighbourhood sharing app for food and household items: list from a photo with AI, find what's nearby, and hand it over safely for free or for community credits.",
  brief: {
    problem: "Good food and household items get thrown away while a neighbour a few streets away could have used them.",
    did: "In a group, I built screens for the first version. In the 2026 rebuild I made the API, the database rules, the AI service, and the new app screens.",
    found: "A working prototype: a photo becomes a draft listing, and a one-time code confirms the handover. It runs on demo data, not with a real community yet."
  },
  githubUrl: "https://github.com/adriennie/EcoShare-App",
  gallery: [
    { src: "projects/ecoshare/demo-feed.jpg", alt: "Explore screen with a grid of nearby items and the reason one is shown", caption: "Explore · what neighbours are giving away" },
    { src: "projects/ecoshare/demo-chat.jpg", alt: "Chat about a winter jacket with one message held for review", caption: "Chat · messages are screened before delivery" },
    { src: "projects/ecoshare/demo-handover.jpg", alt: "Handover screen with a six-digit pickup code and a completed exchange", caption: "Handover · a one-time code confirms it" },
    { src: "projects/ecoshare/demo-impact.jpg", alt: "Impact screen with the CO₂ avoided, a growing tree, and badges", caption: "Impact · CO₂ avoided and badges" }
  ],
  tags: ["Expo SDK 58", "TypeScript", "Express 5", "Supabase", "pgvector", "FastAPI", "Hugging Face"],
  video: { youtubeId: "TNaDs7s6ITM", title: "EcoShare one-minute demo", poster: "projects/ecoshare/demo-listing.jpg" },
  artifacts: {
    type: "Repository Highlights",
    items: [
      "Expo app, Express API, and FastAPI ML service",
      "Supabase schema with row-level security and pgvector",
      "CI, weekly MLOps workflow, and secret scanning"
    ],
    links: [
      { label: "Demo video", url: "https://youtu.be/TNaDs7s6ITM" },
      { label: "Repository README", url: "https://github.com/adriennie/EcoShare-App/blob/master/README.md" }
    ]
  },
  contribution: [
    "In 2025: the screens for exploring, for food and other free items, for a single item, and for getting started.",
    "In the 2026 rebuild: the Express API, the database with its row-level security rules, the FastAPI service behind the AI features, and the new app screens.",
    "Tests, CI, demo data, and the demo video.",
    "My teammates built the first version’s messaging, credits, and image upload."
  ],
  bottlenecks: [
    {
      challenge: "Listing an item takes too long, so people bin it instead",
      solution: "A photo becomes a draft listing (title, category, allergens, storage tip, shelf life). Open Hugging Face models do the drafting: a hosted vision-language model, or CLIP and BLIP running locally for free. The owner reviews every field before publishing."
    },
    {
      challenge: "Handovers between strangers need trust",
      solution: "Every exchange is confirmed with a one-time 6-digit pickup code. Only its bcrypt hash is stored, it expires, and it locks after five attempts. Credits move only when the code is accepted, through an append-only double-entry ledger."
    },
    {
      challenge: "AI features must never block the app",
      solution: "All model calls go through one ML service that holds the Hugging Face token. Every call has a timeout and a fallback, so listings, the feed, and moderation keep working when a model is unavailable."
    }
  ],
  evaluationNotes: "EcoShare is a group project built for B.Tech CSE Major Project 1. It runs with demo data rather than a live community. The README notes that local CLIP picked the right category for 14 of 14 demo photos, which is a small check rather than an accuracy benchmark.",
  readmeSections: [
    {
      title: "Features",
      bullets: [
        "Snap and AI fills it in: category, caption, allergens, and storage tips drafted from a photo.",
        "A \"For you\" feed ranked by interests, distance, and freshness, with candidates from pgvector similarity and a learned ranker.",
        "Realtime request and chat, with every message screened by a toxicity model; flagged messages are held for review.",
        "Community credits with holds at accept time and idempotent settlement, plus impact tracking in kg CO₂e avoided."
      ]
    },
    {
      title: "Stack",
      table: {
        headers: ["Layer", "Technology"],
        rows: [
          ["App", "Expo SDK 58, React Native, Expo Router, TypeScript, Reanimated"],
          ["API", "Node 20+, Express 5, zod, pino, helmet, rate limiting"],
          ["Data", "Supabase: Postgres, row-level security, pgvector, Storage, Realtime"],
          ["AI / ML", "FastAPI, Hugging Face (hosted or local), PyTorch, scikit-learn, LightGBM, MLflow"],
          ["Delivery", "Docker Compose, GitHub Actions (CI, weekly MLOps, gitleaks)"]
        ]
      }
    },
    {
      title: "Scope and limits",
      bullets: [
        "Built as a team for a B.Tech major project; it is a working prototype with demo data, not a deployed service.",
        "Model quality checks are small and informal; the reliability badge is shown to users but never used to block anyone."
      ]
    }
  ],
  architecture: `Application Architecture:
├── App: Expo Router screens for listings, feed, chat, credits, and impact
├── API: Express 5 service that verifies the Supabase session on every request
├── Data: Supabase Postgres with row-level security, pgvector, Storage, and Realtime
└── ML service: FastAPI calling Hugging Face models, each with a timeout and fallback`,
  preview: {
    eyebrow: "HOW THE APP FITS TOGETHER",
    title: "From a photo to a safe handover",
    note: "Architecture overview based on the repository README.",
    steps: [
      { label: "Snap", detail: "A photo becomes a draft listing that the owner reviews." },
      { label: "Discover", detail: "A nearby feed ranked by interests, distance, and freshness." },
      { label: "Request", detail: "One-tap request and realtime chat with toxicity screening." },
      { label: "Hand over", detail: "A one-time pickup code releases the credits." }
    ],
    capabilities: ["AI listings", "pgvector feed", "Realtime chat", "Credit ledger", "Moderation"]
  },
  stats: [
    { label: "Demo photos sorted correctly by AI", value: "14 of 14" },
    { label: "AI calls", value: "Timeout + fallback on every call" },
    { label: "Pickup code", value: "6 digits · locks after 5 tries" }
  ],
  overview: "Good food and household items get thrown away every day while a neighbour a few streets away could have used them. EcoShare, built as a group for B.Tech CSE Major Project 1, makes passing something on as easy as taking a photo and makes the handover trustworthy: AI drafts the listing, a ranked feed surfaces nearby items, and a one-time pickup code confirms every exchange.",
  keyModules: [
    { name: "AI Listing Drafts", desc: "Vision-language or local CLIP and BLIP models turn a photo into a reviewable listing." },
    { name: "Nearby Feed", desc: "pgvector similarity candidates ordered by a learned ranker, with a heuristic fallback." },
    { name: "Safe Handover", desc: "Hashed one-time pickup codes and an append-only credit ledger." },
    { name: "Trust & Safety", desc: "Toxicity and image moderation, food-safety rules, reports, and an admin queue." }
  ]
};
