import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { projects } from '../../data/projects/index.js';
import { localiseProject } from '../../data/projects/localise.js';
import { getPosts } from '../../lib/posts.js';

// Builds one 1200×630 share image per project and post in each language, plus "home" and "All projects".
const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFile(require.resolve(`${pkg}/files/${file}`));

const home = {
  id: 'home',
  subtitle: 'M.Sc. Artificial Intelligence · USI Lugano',
  title: 'Adrika Pradhan',
  tagline: 'LLM inference, LoRA serving, trustworthy AI, and deep learning for scientific data — with the limits written down.',
  stats: [
    { label: 'Projects', value: String(projects.length) },
    { label: 'Focus', value: 'LLM systems' },
    { label: 'Based in', value: 'Lugano, CH' },
  ],
};

const languages = ['en', 'de'] as const;
const allProjects = {
  en: { subtitle: 'Adrika Pradhan', title: 'All projects', tagline: 'LLM systems, applied machine learning, and group products, each with its results and limits.', stats: [] },
  de: { subtitle: 'Adrika Pradhan', title: 'Alle Projekte', tagline: 'LLM-Systeme, angewandtes maschinelles Lernen und Gruppenprodukte, jeweils mit Ergebnissen und Grenzen.', stats: [] },
};

export const getStaticPaths: GetStaticPaths = async () => [
  { params: { id: 'home' }, props: { entry: home } },
  ...languages.map((language) => ({ params: { id: `projects-${language}` }, props: { entry: allProjects[language] } })),
  ...projects.map((project) => ({ params: { id: project.id }, props: { entry: project } })),
  ...projects.map((project) => ({ params: { id: `de-${project.id}` }, props: { entry: localiseProject(project, 'de') } })),
  ...(await getPosts()).flatMap((post) => languages.map((language) => ({
    params: { id: `post-${language}-${post.slug}` },
    props: { entry: { subtitle: 'Adrika Pradhan', title: post[language].data.title, tagline: post[language].data.summary, stats: [] } },
  }))),
];

// Shortens at a word boundary so share cards never end mid-word.
const clip = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:·—-]$/, '').trimEnd()}…`;
};

export const GET: APIRoute = async ({ props }) => {
  const { entry } = props as { entry: typeof home };
  const [interRegular, interBold, mono] = await Promise.all([
    font('@fontsource/inter', 'inter-latin-400-normal.woff'),
    font('@fontsource/inter', 'inter-latin-800-normal.woff'),
    font('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff'),
  ]);

  const stats = (entry.stats || []).slice(0, 3);
  const node = {
    type: 'div',
    props: {
      style: {
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        boxSizing: 'border-box', padding: '64px 72px', background: '#0D1433', color: '#FFFFFF', fontFamily: 'Inter',
        backgroundImage: 'linear-gradient(180deg, #0D1433 30%, #1E3172)',
      },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', flexDirection: 'column', gap: 22 },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 },
                  children: [
                    { type: 'div', props: { style: { fontFamily: 'JetBrains Mono', fontSize: 20, color: '#FFFFFF', letterSpacing: 2, textTransform: 'uppercase' }, children: clip(entry.subtitle, 60) } },
                    { type: 'div', props: { style: { fontFamily: 'JetBrains Mono', fontSize: 18, color: '#FFFFFF', flexShrink: 0 }, children: 'adriennie.github.io/Portfolio' } },
                  ],
                },
              },
              { type: 'div', props: { style: { fontSize: entry.title.length > 40 ? 58 : 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }, children: clip(entry.title, 80) } },
              { type: 'div', props: { style: { fontSize: 28, lineHeight: 1.4, color: '#FFFFFF', maxWidth: 1000 }, children: clip(entry.tagline, 150) } },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex' },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', gap: 18 },
                  children: stats.map((stat) => ({
                    type: 'div',
                    props: {
                      style: { display: 'flex', flexDirection: 'column', gap: 6, boxSizing: 'border-box', padding: '16px 22px', borderRadius: 18, background: '#FFFFFF', maxWidth: 340 },
                      children: [
                        { type: 'div', props: { style: { fontFamily: 'JetBrains Mono', fontSize: 22, color: '#0A0A0A' }, children: clip(stat.value, 30) } },
                        { type: 'div', props: { style: { fontSize: 16, color: '#475569' }, children: clip(stat.label, 34) } },
                      ],
                    },
                  })),
                },
              },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(node as any, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter', data: interRegular, weight: 400, style: 'normal' },
      { name: 'Inter', data: interBold, weight: 800, style: 'normal' },
      { name: 'JetBrains Mono', data: mono, weight: 500, style: 'normal' },
    ],
  });
  const png = new Resvg(svg).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
