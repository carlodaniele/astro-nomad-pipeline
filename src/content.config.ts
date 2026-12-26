import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			journey: z.string().nullish().transform((value) => value?.trim() || undefined),
		}),
});

const journeys = defineCollection({
	loader: glob({ base: './src/content/journeys', pattern: '**/*.md' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			region: z.string(),
			heroImage: image(),
		}),
});

const mechanics = defineCollection({
	loader: glob({
		base: './src/content/mechanics',
		pattern: '**/*.md',
	}),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			chapter: z.number(),
			part: z.number(),
			draft: z.boolean().default(false),
			heroImage: image().optional(),
			heroImageAlt: z.string().optional(),
		}),
});

export const collections = { blog, journeys, mechanics };
