# Adrika Pradhan — Portfolio

Personal portfolio for my work in artificial intelligence, machine learning, and practical AI systems. I’m an M.Sc. Artificial Intelligence student at Università della Svizzera italiana (USI) in Lugano, Switzerland.

**Live site:** [adriennie.github.io/Portfolio](https://adriennie.github.io/Portfolio/)

## What’s here

- Selected projects in LLM inference, LoRA adapters, scientific image processing, and applied ML.
- Project pages with implementation details, results, limitations, and research artifacts where available.
- A research console, skills and education sections, and contact links.
- Two short posts about what the projects taught me.
- The whole site in English and German.
- Responsive layout, keyboard-accessible command palette (`⌘K` / `Ctrl+K`), and reduced-motion support.
- Downloadable résumé.

## Tech stack

- [Astro](https://astro.build/) for static site generation
- [React](https://react.dev/) for interactive components
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Framer Motion](https://www.framer.com/motion/) for UI animation
- GitHub Pages and GitHub Actions for hosting and deployment

## Run locally

Requires Node.js 22.12 or newer.

```sh
cd my-portfolio
npm ci
npm run dev
```

The development server runs at `http://localhost:4321/Portfolio/`.

Build and preview the production site locally:

```sh
npm run build
npm run preview
```

## Deploy

The workflow at `.github/workflows/deploy.yml` builds the Astro app from `my-portfolio/` and deploys `my-portfolio/dist/` to GitHub Pages when code is pushed to `main`. It can also be started manually from the repository’s **Actions** tab.

Pull requests to `main` run the same build and a check for broken internal links, but publish nothing. Run the same check locally with `npm run build` and then `npm run check:links`.

GitHub Pages must use **GitHub Actions** as its publishing source under **Settings → Pages**. The Astro configuration targets the project site path `/Portfolio/`.

> The repository can be private while its GitHub Pages site is public. Don’t include secrets or private information in the site or its build output.

## Repository layout

```text
.
├── .github/workflows/deploy.yml    # Build and deploy workflow
├── readme.md                       # This file
└── my-portfolio/                   # The Astro app
    ├── public/                     # Served as is: résumé, paper, favicon
    │   └── projects/<id>/          # Screenshots and video posters per project
    ├── src/
    │   ├── assets/                 # Images processed by the build
    │   ├── components/             # React and Astro components (see below)
    │   ├── content/posts/<slug>/   # Blog posts: en.md and de.md
    │   ├── content.config.ts       # Fields every post needs
    │   ├── data/
    │   │   ├── projects/           # One file per project; index.js sets the order and the home-page selection
    │   │   │   ├── de/             # German text for each project page
    │   │   │   └── localise.js     # Puts the German text over the English data
    │   │   ├── lines-of-code.json  # Written by `npm run count:lines`
    │   │   ├── site.js             # Visitor stats setting
    │   │   ├── logTriageReplay.js  # Recorded run behind the log-triage replay
    │   │   └── timeline.js         # Education and experience
    │   ├── layouts/                # ProjectPage.astro, AllProjects.astro and PostPage.astro
    │   ├── lib/                    # Links inside the site, and loading posts
    │   ├── pages/
    │   │   ├── index.astro         # Home page, metadata, opening scroll position
    │   │   ├── projects/, posts/   # English pages
    │   │   ├── de/                 # The same pages in German
    │   │   └── og/[id].png.ts      # Share images, generated at build time
    │   └── styles/                 # global.css (Tailwind setup, shared styles) and project-themes.css
    ├── scripts/                    # Link check and lines-of-code counter
    ├── astro.config.mjs
    └── package.json
```

### Components

| File | What it does |
| --- | --- |
| `PortfolioGrid.jsx` | The whole home page: navigation, sections, command palette, language switch, contact form |
| `HeroStage.jsx` | Opening sequence: the name in 3D, which scrolls up into the introduction |
| `ThemeHead.astro` | Dark and light theme, shared by every page |
| `PageHead.astro` | Title, share image, and language links for project pages and posts |
| `LanguageAndTheme.astro` | Language link and theme button on project pages and posts |
| `VisitorStats.astro` | Optional page-view counting |
| `Icons3D.jsx` | The 3D icons (Python, Rust, LLM, and others), drawn as SVG |
| `ProjectShowcase.jsx` | Carousel of the home page’s selected projects: driven by scrolling on large screens, a vertical stack of cards on phones and short windows |
| `WritingList.jsx` | The post cards on the home page |
| `ProjectEvidence.jsx` | The chart or table beside each project in the carousel |
| `SkillConstellation.jsx` | Skills, linked to the projects that use them |
| `CareerTimeline.jsx` | Education and experience timeline |
| `MotionKit.jsx` | Shared animations, section headings, and the pink selection frame |
| `PipelineSteps.astro` | The "How it works" diagram on project pages |
| `LinesOfCode.astro` | Size of a project and its languages |
| `LogTriageReplay.jsx`, `VllmPlayground.jsx`, `LoraPlayground.jsx` | Interactive demos on individual project pages |

### Themes

The site opens in the dark theme. The sun/moon button switches to the light one, and the choice is remembered.

- Colours are tokens in `src/styles/global.css`. The `@theme` block holds the dark values, and `[data-theme="light"]` holds the light ones. Change a colour in both.
- Use the tokens (`bg-surface`, `text-ink`, `text-muted`, `text-link`, `border-line`, `text-hot`) instead of fixed colours, so both themes keep working.
- Each project has its own colours on its page and cards. `src/styles/project-themes.css` builds a theme from a hue and a strength, so a new one is a single line.
- `ThemeHead.astro` applies the saved theme before the page is drawn. Every page needs it in its `<head>`.
- The share images in `pages/og/[id].png.ts` and the icons in `Icons3D.jsx` set their own colours.

The same file defines two variants for the carousel: `stage:` (large screen with motion allowed) and `stack:` (everything else).

## Add a project

1. Create `my-portfolio/src/data/projects/<id>.js` with a default export. `<id>` becomes the URL: `/Portfolio/projects/<id>`. `sentinel.js` is a good one to copy.
2. Import it in `projects/index.js` and place it in the list. That order is the order on the “All projects” page. To show it on the home page too, add it to `featuredProjects` in the same file; four is a good number.
3. Create `projects/de/<id>.js` with the German text and add it to `projects/de/index.js`. It repeats the shape of the English file and leaves out what stays the same. Use `undefined` for list entries that need no translation. The build stops with a message if the two don’t match.
4. If it uses a listed skill, add its id in `SkillConstellation.jsx`.
5. Run `npm run count:lines`. It counts the code in every project's GitHub repository, so run it again when a project has grown. `scripts/count-lines.mjs` says what is counted.

The pages, share images, filters, and command-palette entry are created from these files.

| Field | Required | Purpose |
| --- | --- | --- |
| `id`, `title`, `subtitle`, `tagline`, `overview`, `githubUrl`, `tags` | Yes | Page header, the text under "How it works", and search keywords |
| `brief` | Yes | The three short answers near the top: `problem`, `did`, and `found` |
| `stats` | Yes | Three headline numbers; the first also appears on the phone card |
| `architecture` | Yes | A heading line, then one `├── Step: detail` line per pipeline step |
| `keyModules` | Yes | Short descriptions of the main parts |
| `card` | Yes | Home-page text in `en` and `de`, plus the settings below |
| `artifacts`, `readmeSections`, `bottlenecks` | No | Source links, result tables, and design problems |
| `contribution` | For group projects | What I did, shown as “My part in the team” |
| `evaluationNotes` | No | The highlighted note under "Honest limits" |
| `video`, `cover` | No | What the page header shows: a YouTube demo, or else a picture. With neither, it shows the project's chart |
| `gallery`, `preview` | No | Screenshots under the results, and walkthrough steps |

Settings in `card`:

- `tone`: the colour theme of the project's page and cards, from `src/styles/project-themes.css`. One of `rose`, `violet`, `blue`, `gold`, `teal`, `green`, `plum`, or `copper`. A post card uses the theme of its project.
- `note`: the handwritten line on the panel, in `en` and `de`.
- `part`: for group projects, one line about my part, in `en` and `de`.
- `categories`: any of `llm`, `ml`, and `products`. These drive the filters.
- `visual`: the panel `ProjectEvidence.jsx` shows beside the project. Any value it doesn't know shows `stats` instead.

Any English `readmeSections` title containing "limit", "scope", "interpretation", "boundary", or "next step" moves to "Honest limits" automatically.

## Write a post

Create a folder in `my-portfolio/src/content/posts/`. Its name becomes the address: `/Portfolio/posts/<slug>` and `/Portfolio/de/posts/<slug>`. It needs an `en.md` and a `de.md`, each starting with `title`, `summary`, `note` (the handwritten line), `date`, and `project` (a project id). Start links inside a post with `/Portfolio/`.

## Visitor stats

The site can count page views with [GoatCounter](https://www.goatcounter.com/), which sets no cookies. It is off until a code is set:

1. Create a GoatCounter account and choose a code. The address becomes `<code>.goatcounter.com`.
2. Put the code in `my-portfolio/src/data/site.js` and deploy.

Every project and post has its own address, so the dashboard shows which ones people open. Visits from `localhost`, and from browsers that ask not to be tracked, are not counted. While counting is on, the footer says so.

## Link to a section

Add the section name to the home-page URL, for example `/Portfolio/#contact`. Available names: `projects`, `writing`, `about`, `skills`, `certificates`, `contact`. Reloading the page returns to the top, and the browser's Back button returns to the project the visitor left.

## Update the résumé

Edit the “Portfolio CV” tab in the CV Google Doc and keep it to one page. With that tab open, choose **File → Download → PDF** and select only that tab. Save the file as `my-portfolio/public/resume.pdf`. It is the only copy in the repository.
