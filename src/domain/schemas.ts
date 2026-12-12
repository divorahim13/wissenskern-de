import { z } from 'zod';

export const LocaleSchema = z.enum(['de', 'en', 'id']);
export const CategorySchema = z.enum(['leitfaden', 'hilfetext', 'faq', 'richtlinie']);
export const AudienceSchema = z.enum(['redaktion', 'entwicklung', 'pruefstelle', 'alle']);

export const LocalizedTextSchema = z.object({
  de: z.string().min(1),
  en: z.string().min(1),
  id: z.string().min(1),
});

export const ContentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().min(1),
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    text: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('paragraph'),
    text: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('callout'),
    variant: z.enum(['info', 'warning', 'success']),
    title: LocalizedTextSchema,
    text: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('steps'),
    title: LocalizedTextSchema,
    items: z.array(LocalizedTextSchema).min(1),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('table'),
    caption: LocalizedTextSchema,
    headers: z.array(LocalizedTextSchema).min(1),
    rows: z.array(z.array(LocalizedTextSchema)),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('faq'),
    items: z.array(
      z.object({
        id: z.string().min(1),
        question: LocalizedTextSchema,
        answer: LocalizedTextSchema,
      }),
    ).min(1),
  }),
]);

export const UpdateArticleSchema = z.object({
  title: LocalizedTextSchema.optional(),
  summary: LocalizedTextSchema.optional(),
  category: CategorySchema.optional(),
  audience: AudienceSchema.optional(),
  version: z.string().min(1).max(32).optional(),
  tags: z.array(z.string().min(1).max(40)).optional(),
  blocks: z.array(ContentBlockSchema).min(1).optional(),
});

export const CreateArticleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(3).max(80),
  code: z.string().min(2).max(20),
  category: CategorySchema,
  audience: AudienceSchema,
  tags: z.array(z.string().min(1)).default([]),
  title: LocalizedTextSchema,
  summary: LocalizedTextSchema,
  blocks: z.array(ContentBlockSchema).min(1),
});

export const ExportPdfRequestSchema = z.object({
  scope: z.enum(['single', 'bundle']).default('single'),
  slug: z.string().min(1).optional(),
  locale: LocaleSchema.default('de'),
  includeCoverPage: z.boolean().default(true),
  includeToc: z.boolean().default(true),
  author: z.string().min(1).max(120).default('WissensKern DE Redaktion'),
  responseMode: z.enum(['binary', 'report']).default('binary'),
});

export const AccessibilityReportInputSchema = z.object({
  pageUrl: z.string().min(1).max(200),
  category: z.enum(['kontrast', 'tastatur', 'screenreader', 'pdf_ua', 'sonstiges']),
  severity: z.enum(['niedrig', 'mittel', 'hoch']),
  description: z.string().min(10).max(2000),
  reporterEmail: z.string().email().default('divo732@gmail.com'),
});
