import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One folder per post with an en.md and a de.md. The folder name is the address.
const posts = defineCollection({
	loader: glob({ pattern: '*/{en,de}.md', base: './src/content/posts' }),
	schema: z.object({
		title: z.string(),
		summary: z.string(),
		note: z.string(), // Handwritten line on the card
		date: z.coerce.date(),
		project: z.string(), // Id of the project the post is about
		tone: z.enum(['blue', 'pink', 'violet', 'amber', 'green']),
	}),
});

export const collections = { posts };
