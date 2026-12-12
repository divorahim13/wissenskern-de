import { describe, expect, it } from 'vitest';
import { SEED_ARTICLES } from '@/data/seedArticles';
import { evaluateWcagContrast } from '@/domain/contrast';
import { buildCacheHeaders, computeEtag, matchesIfNoneMatch } from '@/domain/etag';
import { buildTaggedPdfUa } from '@/domain/pdfua/builder';

describe('WissensKern DE Domain & PDF/UA Engine', () => {
  it('calculates accurate WCAG 2.1 contrast ratios for light and dark tokens', () => {
    const primaryLight = evaluateWcagContrast('#09090B', '#FFFFFF');
    expect(primaryLight.ratio).toBeGreaterThan(18);
    expect(primaryLight.passesAA).toBe(true);
    expect(primaryLight.passesAAA).toBe(true);

    const accentBtn = evaluateWcagContrast('#FFFFFF', '#1D4ED8');
    expect(accentBtn.ratio).toBeGreaterThan(6.5);
    expect(accentBtn.passesAA).toBe(true);

    const badPair = evaluateWcagContrast('#D4D4D8', '#FFFFFF');
    expect(badPair.passesAA).toBe(false);
  });

  it('computes deterministic SHA-256 ETags and matches If-None-Match headers', () => {
    const payload = { slug: 'bitv-2-0-web-richtlinien', v: 1 };
    const etagA = computeEtag(payload);
    const etagB = computeEtag(payload);
    expect(etagA).toBe(etagB);
    expect(etagA.startsWith('"wk-')).toBe(true);

    expect(matchesIfNoneMatch(etagA, etagA)).toBe(true);
    expect(matchesIfNoneMatch(`"wk-other", ${etagA}`, etagA)).toBe(true);
    expect(matchesIfNoneMatch('"wk-stale"', etagA)).toBe(false);

    const headers = buildCacheHeaders(etagA, 'HIT');
    expect(headers['X-WissensKern-Cache']).toBe('HIT');
    expect(headers.ETag).toBe(etagA);
  });

  it('compiles a valid ISO 14289-1 tagged PDF/UA binary with StructTreeRoot, /Lang, and XMP', async () => {
    const { pdfBytes, report } = await buildTaggedPdfUa({
      articles: [SEED_ARTICLES[0]],
      locale: 'de',
      includeCoverPage: true,
      includeToc: true,
      author: 'QA Automated Test',
    });

    const rawPdf = Buffer.from(pdfBytes).toString('latin1');
    expect(rawPdf.startsWith('%PDF-')).toBe(true);
    expect(rawPdf).toContain('/StructTreeRoot');
    expect(rawPdf).toContain('/ParentTree');
    expect(rawPdf).toContain('/MarkInfo');
    expect(rawPdf).toContain('/Marked true');
    expect(rawPdf).toContain('/DisplayDocTitle true');
    expect(rawPdf).toContain('/Lang');
    expect(rawPdf).toContain('pdfuaid:part>1</pdfuaid:part>');

    expect(report.lang).toBe('de-DE');
    expect(report.marked).toBe(true);
    expect(report.pageCount).toBeGreaterThanOrEqual(2);
    expect(report.matterhornChecks.every((c) => c.status === 'PASS')).toBe(true);
    expect(report.structTree.role).toBe('Document');
    expect((report.structTree.children ?? []).length).toBeGreaterThan(0);
  });

  it('compiles a multi-article handbook bundle into PDF/UA without errors', async () => {
    const { pdfBytes, report } = await buildTaggedPdfUa({
      articles: SEED_ARTICLES,
      locale: 'en',
      includeCoverPage: true,
      includeToc: true,
    });

    expect(pdfBytes.byteLength).toBeGreaterThan(4000);
    expect(report.lang).toBe('en-US');
    expect(report.pageCount).toBeGreaterThanOrEqual(5);
  });
});
