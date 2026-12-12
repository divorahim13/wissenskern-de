import { NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'WissensKern DE — Knowledge & PDF/UA Platform API',
      version: '1.0.0',
      description:
        'Headless structured knowledge platform API with deterministic SHA-256 ETag caching, search, accessibility reporting, and ISO 14289-1 tagged PDF/UA-1 generation.',
    },
    paths: {
      '/api/health': {
        get: { summary: 'Service and PDF engine health check', responses: { '200': { description: 'Healthy' } } },
      },
      '/api/articles': {
        get: {
          summary: 'List structured knowledge articles with ETag caching',
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'audience', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'locale', in: 'query', schema: { type: 'string', enum: ['de', 'en', 'id'] } },
          ],
          responses: {
            '200': { description: 'Article list + ETag header' },
            '304': { description: 'Not Modified when If-None-Match matches' },
          },
        },
        post: {
          summary: 'Create a new structured knowledge article',
          responses: { '201': { description: 'Article created' } },
        },
      },
      '/api/articles/{slug}': {
        get: {
          summary: 'Fetch a single knowledge article with HTTP ETag',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Article object' }, '304': { description: 'Cache Hit' } },
        },
        patch: {
          summary: 'Update article title, summary, or blocks from Live Editorial workbench',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Article updated & cache revalidated' } },
        },
      },
      '/api/search': {
        get: {
          summary: 'Full-text multi-language search across structured knowledge blocks',
          responses: { '200': { description: 'Ranked matching articles' } },
        },
      },
      '/api/export/pdf': {
        post: {
          summary: 'Compile and stream a real ISO 14289-1 Tagged PDF/UA-1 binary or structure report',
          responses: {
            '200': { description: 'application/pdf binary or JSON StructTreeRoot inspection report' },
          },
        },
      },
      '/api/accessibility-reports': {
        get: { summary: 'List submitted BITV 2.0 barrier reports', responses: { '200': { description: 'OK' } } },
        post: { summary: 'Submit a new barrier report to Prüfstelle', responses: { '201': { description: 'Created' } } },
      },
    },
  };

  return NextResponse.json(spec, { status: 200 });
}
