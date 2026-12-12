import { NextRequest, NextResponse } from 'next/server';
import { getArticleBySlug, updateArticleBySlug } from '@/data/store';
import { buildCacheHeaders, computeEtag, matchesIfNoneMatch } from '@/domain/etag';
import { UpdateArticleSchema } from '@/domain/schemas';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const start = performance.now();
  const { slug } = await context.params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return NextResponse.json({ error: `Article "${slug}" not found` }, { status: 404 });
  }

  const etag = computeEtag(article);
  if (matchesIfNoneMatch(request.headers.get('if-none-match'), etag)) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ...buildCacheHeaders(etag, 'HIT'),
        'X-Response-Time-Ms': (performance.now() - start).toFixed(2),
      },
    });
  }

  return NextResponse.json(
    { article, etag },
    {
      status: 200,
      headers: {
        ...buildCacheHeaders(etag, 'MISS'),
        'X-Response-Time-Ms': (performance.now() - start).toFixed(2),
      },
    },
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  try {
    const { slug } = await context.params;
    const body = await request.json();
    const parsed = UpdateArticleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updated = await updateArticleBySlug(slug, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: `Article "${slug}" not found` }, { status: 404 });
    }

    const etag = computeEtag(updated);
    return NextResponse.json(
      { article: updated, etag },
      {
        status: 200,
        headers: buildCacheHeaders(etag, 'REVALIDATED'),
      },
    );
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }
}
