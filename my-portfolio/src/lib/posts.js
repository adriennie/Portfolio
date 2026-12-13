import { getCollection } from 'astro:content';

// Every post once, newest first, with both languages: { slug, en, de }.
export async function getPosts() {
	const entries = await getCollection('posts');
	const slugs = [...new Set(entries.map((entry) => entry.id.split('/')[0]))];
	const find = (slug, language) => {
		const entry = entries.find((item) => item.id === `${slug}/${language}`);
		if (!entry) throw new Error(`The post "${slug}" needs a ${language}.md file.`);
		return entry;
	};
	return slugs
		.map((slug) => ({ slug, en: find(slug, 'en'), de: find(slug, 'de') }))
		.sort((a, b) => b.en.data.date - a.en.data.date || a.slug.localeCompare(b.slug));
}

export const readingMinutes = (entry) => Math.max(1, Math.round(entry.body.split(/\s+/).length / 200));
