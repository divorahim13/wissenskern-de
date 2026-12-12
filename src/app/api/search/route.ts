import { NextRequest, NextResponse } from 'next/server';
import { listArticles } from '@/data/store';
import { LocaleSchema } from '@/domain/schemas';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const start = performance.now();
  const q = (request.nextUrl.searchParams.get('q') ?? '').trim();
  const rawLocale = request.nextUrl.searchParams.get('locale') ?? 'de';
  const locale = LocaleSchema.safeParse(rawLocale).data ?? 'de';

  const { articles } = await listArticles({ query: q, locale });
  const results = articles.map((article) => ({
    id: article.id,
    code: article.code,
    slug: article.slug,
    category: article.category,
    audience: article.audience,
    title: article.title[locale],
    summary: article.summary[locale],
    tags: article.tags,
  }));

  return NextResponse.json({
    query: q,
    locale,
    total: results.length,
    latencyMs: Number((performance.now() - start).toFixed(2)),
    results,
  });
}
