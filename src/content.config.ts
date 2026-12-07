import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    order: z.number().int().min(1).max(60),
    title: z.string(),
    h1: z.string(),
    description: z.string().min(40).max(160),
    topic: z.enum(['官网认知', '真假官网', '地址与访问', '注册购买安全', '品牌与年度研究', '风险与购买安全']),
    schemaType: z.enum(['Article', 'TechArticle']),
    contentYear: z.number(),
    datePublished: day,
    dateModified: day,
    lastVerifiedAt: day,
    sourceVerifiedAt: day,
    sources: z.array(z.object({ label: z.string(), url: z.string().optional() })).min(1),
    related: z.array(z.string()).min(2),
    updateHistory: z.array(z.object({ date: day, note: z.string() })).min(1)
  })
});

export const collections = { articles };
