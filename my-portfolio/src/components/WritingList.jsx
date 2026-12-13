import React from 'react';
import { postHref } from '../lib/links.js';

// Cards for the blog posts. `posts` comes from pages/index.astro.
export default function WritingList({ posts, language }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {posts.map((post) => {
        const { title, summary, note, minutes } = post[language];
        return (
          <li key={post.slug}>
            <a href={postHref(post.slug, language)} className="tactile group flex h-full flex-col gap-3 rounded-3xl border border-line p-6 transition-colors hover:border-accent-500 sm:p-8" style={{ backgroundColor: `var(--color-tone-${post.tone})` }}>
              <p className="-rotate-1 font-hand text-2xl font-bold leading-tight text-hot">{note}</p>
              <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-3xl">{title}</h3>
              <p className="text-base leading-relaxed text-soft">{summary}</p>
              <p className="mt-auto pt-3 text-sm font-medium text-link"><span className="group-hover:underline">{language === 'de' ? 'Lesen' : 'Read it'}</span> · {minutes} {language === 'de' ? 'Min.' : 'min'} <span aria-hidden="true">→</span></p>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
