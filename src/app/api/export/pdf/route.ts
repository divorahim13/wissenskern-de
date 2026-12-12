import { NextRequest, NextResponse } from 'next/server';
import { getArticleBySlug, listArticles } from '@/data/store';
import { buildTaggedPdfUa } from '@/domain/pdfua/builder';
import { ExportPdfRequestSchema } from '@/domain/schemas';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = ExportPdfRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid PDF export parameters', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { scope, slug, locale, includeCoverPage, includeToc, author, responseMode } = parsed.data;
    let targetArticles = [];

    if (scope === 'single') {
      if (!slug) {
        return NextResponse.json(
          { error: 'Field "slug" is required when scope is "single".' },
          { status: 400 },
        );
      }
      const article = await getArticleBySlug(slug);
      if (!article) {
        return NextResponse.json({ error: `Article "${slug}" not found.` }, { status: 404 });
      }
      targetArticles = [article];
    } else {
      const { articles } = await listArticles({ locale });
      targetArticles = articles;
    }

    const { pdfBytes, report } = await buildTaggedPdfUa({
      articles: targetArticles,
      locale,
      includeCoverPage,
      includeToc,
      author,
    });

    if (responseMode === 'report') {
      return NextResponse.json({ report }, { status: 200 });
    }

    const filename =
      scope === 'single' && slug
        ? `wissenskern-${slug}-${locale}-pdfua.pdf`
        : `wissenskern-gesamthandbuch-${locale}-pdfua.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'X-PDFUA-Standard': 'ISO-14289-1',
        'X-PDFUA-Pages': String(report.pageCount),
        'X-PDFUA-Checksum': report.checksumSha256,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF/UA compilation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
