import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(200),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      category: z.enum(['roller', 'skateboarding', 'nea', 'syllogos']),
      image: image().optional(),
      imageAlt: z.string().optional(),
      youtube: z.string().optional(),
      instagram: z.string().url().optional(),
      author: z.string().default('Τροχοφόροι Αθήνας'),
      draft: z.boolean().default(false),
    }),
});

export const collections = { articles };
