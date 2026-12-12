'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  FileDown,
  Filter,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';
import { PdfExportModal } from '@/components/pdf/PdfExportModal';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { Hinweisbox } from '@/components/ui/Hinweisbox';
import { SEED_ARTICLES } from '@/data/seedArticles';
import type { ArticleCategory, AudienceRole, ContentBlock, KnowledgeArticle } from '@/domain/types';

export function KnowledgePortal() {
  const { locale, t } = usePlatform();
  const searchParams = useSearchParams();
  const slugParam = searchParams.get('article');

  const [articles, setArticles] = useState<KnowledgeArticle[]>(SEED_ARTICLES);
  const [selectedSlug, setSelectedSlug] = useState<string>(slugParam || SEED_ARTICLES[0].slug);
  const [categoryFilter, setCategoryFilter] = useState<ArticleCategory | 'all'>('all');
  const [audienceFilter, setAudienceFilter] = useState<AudienceRole | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [mode, setMode] = useState<'read' | 'edit'>('read');
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Live HTTP ETag Cache telemetry
  const [etag, setEtag] = useState<string>('');
  const [cacheStatus, setCacheStatus] = useState<string>('INIT');
  const [httpStatus, setHttpStatus] = useState<number>(200);
  const [latencyMs, setLatencyMs] = useState<string>('—');

  // Live Editorial Workbench Draft
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftParagraph, setDraftParagraph] = useState('');
  const [savingDraft, setSavingDraft] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchArticles = useCallback(async () => {
    const start = performance.now();
    try {
      const res = await fetch(`/api/articles?locale=${locale}`);
      const headerEtag = res.headers.get('ETag') ?? '';
      const headerCache = res.headers.get('X-WissensKern-Cache') ?? 'MISS';
      const elapsed = (performance.now() - start).toFixed(1);
      setLatencyMs(`${elapsed} ms`);
      setHttpStatus(res.status);
      if (headerEtag) setEtag(headerEtag);
      setCacheStatus(headerCache);

      if (res.ok) {
        const data = (await res.json()) as { articles: KnowledgeArticle[] };
        setArticles(data.articles);
      }
    } catch {
      // Keep seed fallback cleanly
    }
  }, [locale]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  useEffect(() => {
    if (slugParam && articles.some((a) => a.slug === slugParam)) {
      setSelectedSlug(slugParam);
    }
  }, [slugParam, articles]);

  const filteredArticles = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return articles.filter((art) => {
      if (categoryFilter !== 'all' && art.category !== categoryFilter) return false;
      if (audienceFilter !== 'all' && art.audience !== audienceFilter && art.audience !== 'alle') {
        return false;
      }
      if (!q) return true;
      return (
        art.code.toLowerCase().includes(q) ||
        art.title[locale].toLowerCase().includes(q) ||
        art.summary[locale].toLowerCase().includes(q) ||
        art.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [articles, categoryFilter, audienceFilter, searchText, locale]);

  const activeArticle = useMemo(() => {
    return (
      articles.find((a) => a.slug === selectedSlug) ??
      filteredArticles[0] ??
      articles[0]
    );
  }, [articles, filteredArticles, selectedSlug]);

  useEffect(() => {
    if (!activeArticle) return;
    setDraftTitle(activeArticle.title[locale]);
    setDraftSummary(activeArticle.summary[locale]);
    const firstPara = activeArticle.blocks.find((b) => b.type === 'paragraph');
    setDraftParagraph(firstPara && firstPara.type === 'paragraph' ? firstPara.text[locale] : '');
  }, [activeArticle, locale]);

  const testConditionalCacheHit = async () => {
    if (!activeArticle) return;
    const start = performance.now();
    const prime = await fetch(`/api/articles/${activeArticle.slug}`, { cache: 'no-store' });
    const articleEtag = prime.headers.get('ETag') ?? '';
    const res = await fetch(`/api/articles/${activeArticle.slug}`, {
      cache: 'no-store',
      headers: articleEtag ? { 'If-None-Match': articleEtag } : {},
    });
    const elapsed = (performance.now() - start).toFixed(1);
    setLatencyMs(`${elapsed} ms`);
    setHttpStatus(res.status);
    setEtag(res.headers.get('ETag') ?? articleEtag);
    setCacheStatus(res.headers.get('X-WissensKern-Cache') ?? (res.status === 304 ? 'HIT' : 'MISS'));
  };

  const handleSaveEditorialChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeArticle) return;
    setSavingDraft(true);
    setSaveMessage(null);

    try {
      const updatedBlocks: ContentBlock[] = activeArticle.blocks.map((block) => {
        if (block.type === 'paragraph' && draftParagraph.trim()) {
          return {
            ...block,
            text: { ...block.text, [locale]: draftParagraph.trim() },
          };
        }
        return block;
      });

      const res = await fetch(`/api/articles/${activeArticle.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: { ...activeArticle.title, [locale]: draftTitle.trim() },
          summary: { ...activeArticle.summary, [locale]: draftSummary.trim() },
          blocks: updatedBlocks,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { article: KnowledgeArticle; etag: string };
        setArticles((prev) => prev.map((a) => (a.slug === data.article.slug ? data.article : a)));
        setEtag(data.etag);
        setCacheStatus('REVALIDATED');
        setHttpStatus(200);
        setSaveMessage(
          locale === 'de'
            ? 'Gespeichert! ETag wurde neu berechnet & PDF/UA-Export übernimmt den neuen Inhalt sofort.'
            : locale === 'en'
              ? 'Saved! ETag revalidated & subsequent PDF/UA exports use the updated text immediately.'
              : 'Tersimpan! ETag diperbarui & ekspor PDF/UA berikutnya langsung memakai isi terbaru.',
        );
      }
    } finally {
      setSavingDraft(false);
    }
  };

  const headings = useMemo(() => {
    if (!activeArticle) return [];
    return activeArticle.blocks.filter(
      (b): b is Extract<ContentBlock, { type: 'heading' }> => b.type === 'heading',
    );
  }, [activeArticle]);

  const categories: Array<ArticleCategory | 'all'> = ['all', 'leitfaden', 'hilfetext', 'faq', 'richtlinie'];
  const audiences: Array<AudienceRole | 'all'> = ['all', 'redaktion', 'entwicklung', 'pruefstelle'];

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Compact Architectural Header Strip */}
      <section className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 lg:px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">KERN UX · BITV 2.0</Badge>
              <Badge tone="success">ISO 14289-1 PDF/UA</Badge>
              <span className="font-mono-code text-xs text-[var(--theme-muted)]">
                {filteredArticles.length} / {articles.length} {t.articlesCountLabel}
              </span>
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-[var(--theme-text)] m-0">
              {locale === 'de'
                ? 'Zentrale Wissensplattform & Barrierefreies Publikationssystem'
                : locale === 'en'
                  ? 'Central Knowledge Platform & Accessible Publishing Hub'
                  : 'Platform Pengetahuan Pusat & Sistem Publikasi Aksesibel'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="md"
              onClick={() => setExportModalOpen(true)}
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>{t.exportPdfBtn}</span>
            </Button>
          </div>
        </div>

        {/* Filter & Inline Search Strip */}
        <div className="mt-4 pt-3 border-t border-[var(--theme-border)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Dokumenttyp Filter">
            <span className="inline-flex items-center gap-1 text-xs font-mono-code text-[var(--theme-muted)] mr-1">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            {categories.map((cat) => {
              const label = cat === 'all' ? t.allCategories : t.categoryLabels[cat];
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-7 px-2.5 text-xs font-medium border rounded-[2px] cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--theme-text)] text-[var(--theme-bg)] border-[var(--theme-text)]'
                      : 'bg-[var(--theme-bg)] text-[var(--theme-text)] border-[var(--theme-border-strong)] hover:bg-[var(--theme-elevation-50)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="audience-filter" className="sr-only">
              {t.allAudiences}
            </label>
            <select
              id="audience-filter"
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value as AudienceRole | 'all')}
              className="h-8 px-2.5 text-xs border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
            >
              {audiences.map((aud) => (
                <option key={aud} value={aud}>
                  {aud === 'all' ? t.allAudiences : t.audienceLabels[aud]}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-3.5 h-3.5 text-[var(--theme-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full h-8 pl-8 pr-2.5 text-xs border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Pane Payload Architectural Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)_280px]">
        {/* Left Navigation Tree */}
        <aside
          aria-label="Dokumentationsstruktur"
          className="border-b lg:border-b-0 lg:border-r border-[var(--theme-border)] bg-[var(--theme-surface)] p-4"
        >
          <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-muted)] m-0 mb-3">
            {t.navKnowledge} ({filteredArticles.length})
          </p>

          {filteredArticles.length === 0 ? (
            <p className="text-xs text-[var(--theme-muted)] p-3 border border-[var(--theme-border)] bg-[var(--theme-bg)]">
              {t.emptySearch}
            </p>
          ) : (
            <ul className="list-none m-0 p-0 space-y-1.5">
              {filteredArticles.map((art) => {
                const isSelected = activeArticle?.slug === art.slug;
                return (
                  <li key={art.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlug(art.slug);
                        setSaveMessage(null);
                      }}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`w-full text-left p-2.5 border rounded-[2px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--theme-bg)] border-[var(--theme-accent)] shadow-xs'
                          : 'bg-transparent border-transparent hover:bg-[var(--theme-elevation-50)] hover:border-[var(--theme-border)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[11px] font-bold text-[var(--theme-accent)]">
                          {art.code}
                        </span>
                        <span className="font-mono-code text-[10px] uppercase px-1.5 py-0.5 bg-[var(--theme-elevation-50)] border border-[var(--theme-border)] text-[var(--theme-muted)]">
                          {t.categoryLabels[art.category]}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--theme-text)] leading-snug">
                        {art.title[locale]}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[var(--theme-muted)] font-mono-code">
                        <span>{art.readingMinutes}m</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-[var(--theme-success)]">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          PDF/UA
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Main Editorial & Reader Pane */}
        <main className="p-5 lg:p-8 min-w-0">
          {activeArticle && (
            <article aria-labelledby="active-article-title" className="max-w-3xl space-y-6">
              {/* Breadcrumb + Read/Edit Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--theme-border)]">
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--theme-muted)] font-mono-code">
                  <span>{t.navKnowledge}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.categoryLabels[activeArticle.category]}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="text-[var(--theme-text)] font-semibold">{activeArticle.code}</span>
                </nav>

                <div
                  role="group"
                  aria-label="Ansichtsmodus"
                  className="inline-flex border border-[var(--theme-border-strong)] rounded-[2px] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-pressed={mode === 'read'}
                    onClick={() => setMode('read')}
                    className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium cursor-pointer ${
                      mode === 'read'
                        ? 'bg-[var(--theme-text)] text-[var(--theme-bg)]'
                        : 'bg-[var(--theme-bg)] text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.editModeRead}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'edit'}
                    onClick={() => setMode('edit')}
                    className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium cursor-pointer border-l border-[var(--theme-border-strong)] ${
                      mode === 'edit'
                        ? 'bg-[var(--theme-accent-bg)] text-[var(--theme-accent-ink)]'
                        : 'bg-[var(--theme-bg)] text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)]'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.editModeWrite}</span>
                  </button>
                </div>
              </div>

              {mode === 'read' ? (
                <>
                  {/* Article Header */}
                  <header className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">{activeArticle.code}</Badge>
                      <Badge tone="neutral">{t.audienceLabels[activeArticle.audience]}</Badge>
                      <Badge tone="success">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        {t.pdfReadyBadge}
                      </Badge>
                    </div>
                    <h2
                      id="active-article-title"
                      className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--theme-text)] m-0 leading-tight"
                    >
                      {activeArticle.title[locale]}
                    </h2>
                    <p className="text-base leading-relaxed text-[var(--theme-muted)] m-0">
                      {activeArticle.summary[locale]}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono-code text-[var(--theme-muted)]">
                      <span>
                        {t.versionLabel}: v{activeArticle.version}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {activeArticle.readingMinutes} {t.readingTimeSuffix}
                      </span>
                      <span>
                        {t.updatedLabel}: {activeArticle.updatedAt.slice(0, 10)}
                      </span>
                    </div>
                  </header>

                  {/* Modular Blocks */}
                  <div className="space-y-5">
                    {activeArticle.blocks.map((block) => {
                      if (block.type === 'heading') {
                        return block.level === 2 ? (
                          <h3
                            key={block.id}
                            id={`sec-${block.id}`}
                            className="text-lg font-bold text-[var(--theme-text)] pt-3 border-t border-[var(--theme-border)] m-0"
                          >
                            {block.text[locale]}
                          </h3>
                        ) : (
                          <h4
                            key={block.id}
                            id={`sec-${block.id}`}
                            className="text-base font-semibold text-[var(--theme-text)] m-0"
                          >
                            {block.text[locale]}
                          </h4>
                        );
                      }

                      if (block.type === 'paragraph') {
                        return (
                          <p
                            key={block.id}
                            className="text-sm sm:text-[15px] leading-7 text-[var(--theme-text)] m-0"
                          >
                            {block.text[locale]}
                          </p>
                        );
                      }

                      if (block.type === 'callout') {
                        return (
                          <Hinweisbox key={block.id} variant={block.variant} title={block.title[locale]}>
                            {block.text[locale]}
                          </Hinweisbox>
                        );
                      }

                      if (block.type === 'steps') {
                        return (
                          <div
                            key={block.id}
                            className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 rounded-[2px]"
                          >
                            <p className="text-sm font-bold text-[var(--theme-text)] m-0 mb-3">
                              {block.title[locale]}
                            </p>
                            <ol className="m-0 pl-5 space-y-2 text-sm text-[var(--theme-text)]">
                              {block.items.map((item, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {item[locale]}
                                </li>
                              ))}
                            </ol>
                          </div>
                        );
                      }

                      if (block.type === 'table') {
                        return (
                          <DataTable
                            key={block.id}
                            caption={block.caption[locale]}
                            headers={block.headers.map((h) => h[locale])}
                            rows={block.rows.map((r) => r.map((cell) => cell[locale]))}
                          />
                        );
                      }

                      if (block.type === 'faq') {
                        return (
                          <Accordion
                            key={block.id}
                            items={block.items.map((it) => ({
                              id: it.id,
                              question: it.question[locale],
                              answer: it.answer[locale],
                            }))}
                          />
                        );
                      }

                      return null;
                    })}
                  </div>
                </>
              ) : (
                /* Live Headless Editorial Mode */
                <form
                  onSubmit={handleSaveEditorialChanges}
                  className="space-y-4 border border-[var(--theme-border-strong)] bg-[var(--theme-surface)] p-5 rounded-[2px]"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--theme-border)]">
                    <div>
                      <h2 className="text-base font-bold m-0 text-[var(--theme-text)]">
                        {t.editModeWrite} · {activeArticle.code}
                      </h2>
                      <p className="text-xs text-[var(--theme-muted)] m-0">
                        PATCH /api/articles/{activeArticle.slug} (Single-Source JSON -&gt; Web &amp; PDF/UA)
                      </p>
                    </div>
                    <Badge tone="accent">{locale.toUpperCase()}</Badge>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-title"
                      className="block text-xs font-mono-code font-semibold text-[var(--theme-text)] mb-1"
                    >
                      Titel ({locale.toUpperCase()})
                    </label>
                    <input
                      id="edit-title"
                      type="text"
                      required
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      className="w-full h-9 px-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-summary"
                      className="block text-xs font-mono-code font-semibold text-[var(--theme-text)] mb-1"
                    >
                      Kurzfassung / Summary ({locale.toUpperCase()})
                    </label>
                    <textarea
                      id="edit-summary"
                      rows={3}
                      required
                      value={draftSummary}
                      onChange={(e) => setDraftSummary(e.target.value)}
                      className="w-full p-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                    />
                  </div>

                  {draftParagraph !== '' && (
                    <div>
                      <label
                        htmlFor="edit-paragraph"
                        className="block text-xs font-mono-code font-semibold text-[var(--theme-text)] mb-1"
                      >
                        Primärer Inhaltsparagraph ({locale.toUpperCase()})
                      </label>
                      <textarea
                        id="edit-paragraph"
                        rows={4}
                        value={draftParagraph}
                        onChange={(e) => setDraftParagraph(e.target.value)}
                        className="w-full p-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" variant="primary" size="md" disabled={savingDraft}>
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {savingDraft
                          ? 'Speichern…'
                          : locale === 'de'
                            ? 'Änderungen speichern & Cache erneuern'
                            : 'Save Changes & Revalidate Cache'}
                      </span>
                    </Button>
                    <Button type="button" variant="secondary" size="md" onClick={() => setExportModalOpen(true)}>
                      <FileDown className="w-4 h-4" aria-hidden="true" />
                      <span>{t.exportPdfBtn}</span>
                    </Button>
                  </div>

                  {saveMessage && (
                    <Hinweisbox variant="success" title="REST API Revalidation">
                      {saveMessage}
                    </Hinweisbox>
                  )}
                </form>
              )}
            </article>
          )}
        </main>

        {/* Right Sticky Rail: Outline + PDF Quick Action + Live HTTP Cache Inspector */}
        <aside
          aria-label="Seitenübersicht und Export-Werkzeuge"
          className="border-t xl:border-t-0 xl:border-l border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 space-y-5"
        >
          {/* On this page */}
          <div>
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-muted)] m-0 mb-2.5">
              {t.onThisPage}
            </p>
            {headings.length === 0 ? (
              <p className="text-xs text-[var(--theme-muted)] m-0">
                {activeArticle?.code} · Strukturiertes FAQ/Modul
              </p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-1.5 border-l border-[var(--theme-border-strong)] pl-3">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#sec-${h.id}`}
                      className="text-xs text-[var(--theme-muted)] hover:text-[var(--theme-text)] no-underline hover:underline leading-snug block"
                    >
                      {h.text[locale]}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* PDF Quick Box */}
          <div className="border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] p-3.5 rounded-[2px] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-bold text-[var(--theme-accent)]">
                ISO 14289-1
              </span>
              <Badge tone="success">PDF/UA</Badge>
            </div>
            <p className="text-xs text-[var(--theme-muted)] m-0 leading-relaxed">
              {locale === 'de'
                ? 'Erzeugt ein echtes getaggtes PDF-Dokument inklusive StructTreeRoot & XMP-Metadaten.'
                : locale === 'en'
                  ? 'Compiles a real tagged PDF binary with StructTreeRoot & XMP metadata.'
                  : 'Menghasilkan file biner PDF bertag asli lengkap dengan StructTreeRoot & metadata XMP.'}
            </p>
            <Button
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => setExportModalOpen(true)}
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.exportPdfBtn}</span>
            </Button>
          </div>

          {/* Live HTTP ETag Cache Inspector */}
          <div className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-3.5 rounded-[2px] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-semibold uppercase text-[var(--theme-text)]">
                {t.cacheInspector}
              </span>
              <Badge tone={httpStatus === 304 ? 'success' : 'neutral'}>HTTP {httpStatus}</Badge>
            </div>
            <dl className="m-0 space-y-1 text-[11px] font-mono-code">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--theme-muted)]">Cache-Status:</dt>
                <dd className="m-0 font-bold text-[var(--theme-text)]">{cacheStatus}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--theme-muted)]">Latency:</dt>
                <dd className="m-0 text-[var(--theme-text)]">{latencyMs}</dd>
              </div>
              <div className="pt-1 border-t border-[var(--theme-border)]">
                <dt className="text-[var(--theme-muted)]">ETag (SHA-256):</dt>
                <dd className="m-0 text-[var(--theme-accent)] break-all">{etag || '"pending"'}</dd>
              </div>
            </dl>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-2"
              onClick={testConditionalCacheHit}
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>If-None-Match (304 Test)</span>
            </Button>
          </div>
        </aside>
      </div>

      <PdfExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        activeSlug={activeArticle?.slug}
        activeTitle={activeArticle?.title[locale]}
      />
    </div>
  );
}
