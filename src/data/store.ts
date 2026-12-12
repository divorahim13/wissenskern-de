import { SEED_ACCESSIBILITY_REPORTS, SEED_ARTICLES } from '@/data/seedArticles';
import type {
  AccessibilityReportRecord,
  ArticleCategory,
  AudienceRole,
  KnowledgeArticle,
  Locale,
} from '@/domain/types';

declare global {
  var __wissenskernArticles: KnowledgeArticle[] | undefined;
  var __wissenskernReports: AccessibilityReportRecord[] | undefined;
}

function getArticleMemoryStore(): KnowledgeArticle[] {
  if (!globalThis.__wissenskernArticles) {
    globalThis.__wissenskernArticles = structuredClone(SEED_ARTICLES);
  }
  return globalThis.__wissenskernArticles;
}

function getReportMemoryStore(): AccessibilityReportRecord[] {
  if (!globalThis.__wissenskernReports) {
    globalThis.__wissenskernReports = structuredClone(SEED_ACCESSIBILITY_REPORTS);
  }
  return globalThis.__wissenskernReports;
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ''), key };
}

export async function listArticles(filters?: {
  category?: ArticleCategory | 'all';
  audience?: AudienceRole | 'all';
  query?: string;
  locale?: Locale;
}): Promise<{ articles: KnowledgeArticle[]; source: 'supabase' | 'memory' }> {
  let baseArticles = getArticleMemoryStore();
  let source: 'supabase' | 'memory' = 'memory';

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(`${sb.url}/rest/v1/wk_articles?select=*&order=code.asc`, {
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
        },
        cache: 'no-store',
      });
      if (res.ok) {
        const rows = (await res.json()) as Array<{ payload: KnowledgeArticle }>;
        if (Array.isArray(rows) && rows.length > 0) {
          baseArticles = rows.map((r) => r.payload);
          source = 'supabase';
        }
      }
    } catch {
      // Fall back cleanly to deterministic in-memory dataset
    }
  }

  const locale = filters?.locale ?? 'de';
  const q = filters?.query?.trim().toLowerCase() ?? '';

  const filtered = baseArticles.filter((article) => {
    if (filters?.category && filters.category !== 'all' && article.category !== filters.category) {
      return false;
    }
    if (filters?.audience && filters.audience !== 'all' && article.audience !== filters.audience && article.audience !== 'alle') {
      return false;
    }
    if (!q) return true;

    const haystacks = [
      article.code,
      article.slug,
      article.title[locale],
      article.summary[locale],
      article.tags.join(' '),
      ...article.blocks.map((b) => JSON.stringify(b)),
    ];
    return haystacks.some((item) => item.toLowerCase().includes(q));
  });

  return { articles: filtered, source };
}

export async function getArticleBySlug(slug: string): Promise<KnowledgeArticle | null> {
  const { articles } = await listArticles();
  return articles.find((a) => a.slug === slug) ?? null;
}

export async function updateArticleBySlug(
  slug: string,
  patch: Partial<Pick<KnowledgeArticle, 'title' | 'summary' | 'category' | 'audience' | 'version' | 'tags' | 'blocks'>>,
): Promise<KnowledgeArticle | null> {
  const store = getArticleMemoryStore();
  const idx = store.findIndex((a) => a.slug === slug);
  if (idx === -1) return null;

  const updated: KnowledgeArticle = {
    ...store[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store[idx] = updated;

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await fetch(`${sb.url}/rest/v1/wk_articles?slug=eq.${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ payload: updated, updated_at: updated.updatedAt }),
      });
    } catch {
      // Non-fatal fallback
    }
  }

  return updated;
}

export async function createArticle(article: KnowledgeArticle): Promise<KnowledgeArticle> {
  const store = getArticleMemoryStore();
  store.push(article);

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await fetch(`${sb.url}/rest/v1/wk_articles`, {
        method: 'POST',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slug: article.slug, code: article.code, payload: article }),
      });
    } catch {
      // Non-fatal fallback
    }
  }

  return article;
}

export function listAccessibilityReports(): AccessibilityReportRecord[] {
  return getReportMemoryStore();
}

export function createAccessibilityReport(
  input: Omit<AccessibilityReportRecord, 'id' | 'createdAt' | 'status'>,
): AccessibilityReportRecord {
  const store = getReportMemoryStore();
  const record: AccessibilityReportRecord = {
    ...input,
    id: `acc-${Date.now().toString().slice(-5)}`,
    createdAt: new Date().toISOString(),
    status: 'eingegangen',
  };
  store.unshift(record);
  return record;
}
