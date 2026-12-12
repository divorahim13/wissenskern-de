import { NextRequest, NextResponse } from 'next/server';
import { createArticle, listArticles } from '@/data/store';
import { buildCacheHeaders, computeEtag, matchesIfNoneMatch } from '@/domain/etag';
import { AudienceSchema, CategorySchema, CreateArticleSchema, LocaleSchema } from '@/domain/schemas';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const start = performance.now();
  const url = request.nextUrl;

  const rawCategory = url.searchParams.get('category');
  const rawAudience = url.searchParams.get('audience');
  const rawLocale = url.searchParams.get('locale');
  const query = url.searchParams.get('q') ?? '';

  const category =
    rawCategory && rawCategory !== 'all' ? CategorySchema.safeParse(rawCategory).data ?? 'all' : 'all';
  const audience =
    rawAudience && rawAudience !== 'all' ? AudienceSchema.safeParse(rawAudience).data ?? 'all' : 'all';
  const locale = rawLocale ? LocaleSchema.safeParse(rawLocale).data ?? 'de' : 'de';

  const { articles, source } = await listArticles({ category, audience, query, locale });
  const etag = computeEtag(articles);
  const ifNoneMatch = request.headers.get('if-none-match');

  if (matchesIfNoneMatch(ifNoneMatch, etag)) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ...buildCacheHeaders(etag, 'HIT'),
        'X-Response-Time-Ms': (performance.now() - start).toFixed(2),
      },
    });
  }

  return NextResponse.json(
    {
      count: articles.length,
      source,
      etag,
      articles,
    },
    {
      status: 200,
      headers: {
        ...buildCacheHeaders(etag, 'MISS'),
        'X-Response-Time-Ms': (performance.now() - start).toFixed(2),
      },
    },
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = CreateArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const created = await createArticle({
      id: `art-${Date.now().toString().slice(-4)}`,
      ...parsed.data,
      version: '1.0.0',
      updatedAt: new Date().toISOString(),
      pdfUaCompliant: true,
      readingMinutes: 4,
    });

    return NextResponse.json(
      { article: created, etag: computeEtag(created) },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }
}
