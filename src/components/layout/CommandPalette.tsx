'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Accessibility,
  Contrast,
  FileText,
  Layers,
  Moon,
  Search,
  Server,
  Sun,
  X,
} from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';

interface SearchResultHit {
  id: string;
  code: string;
  slug: string;
  category: string;
  title: string;
  summary: string;
}

export function CommandPalette() {
  const router = useRouter();
  const { locale, t, theme, toggleTheme, toggleHighContrast, commandOpen, setCommandOpen } =
    usePlatform();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchResultHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!commandOpen) return;
    let active = true;
    setLoading(true);
    const controller = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(query)}&locale=${locale}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data: { results?: SearchResultHit[] }) => {
        if (active && Array.isArray(data.results)) {
          setHits(data.results);
        }
      })
      .catch(() => {
        // Ignore aborted requests
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [commandOpen, query, locale]);

  if (!commandOpen) return null;

  const navigate = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.searchPlaceholder}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-20 px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-2xl border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] rounded-[2px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
          <Search className="w-4 h-4 text-[var(--theme-muted)] shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full bg-transparent text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-muted)] border-0 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="Close command palette"
            className="p-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--theme-border)]">
          <div className="p-2">
            <p className="px-2 py-1.5 text-[11px] font-mono-code uppercase tracking-wider text-[var(--theme-muted)] m-0">
              {t.navKnowledge} ({loading ? '…' : hits.length})
            </p>
            {hits.length === 0 && !loading ? (
              <p className="px-3 py-4 text-sm text-[var(--theme-muted)] m-0">{t.emptySearch}</p>
            ) : (
              <ul className="list-none m-0 p-0 space-y-0.5">
                {hits.map((hit) => (
                  <li key={hit.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/?article=${encodeURIComponent(hit.slug)}`)}
                      className="w-full flex items-start justify-between gap-3 px-3 py-2.5 text-left hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-semibold text-[var(--theme-accent)]">
                            {hit.code}
                          </span>
                          <span className="text-sm font-medium text-[var(--theme-text)] truncate">
                            {hit.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--theme-muted)] line-clamp-1 m-0">
                          {hit.summary}
                        </p>
                      </div>
                      <span className="font-mono-code text-[11px] uppercase px-1.5 py-0.5 border border-[var(--theme-border)] text-[var(--theme-muted)] shrink-0">
                        {hit.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-2 bg-[var(--theme-surface)]">
            <p className="px-2 py-1.5 text-[11px] font-mono-code uppercase tracking-wider text-[var(--theme-muted)] m-0">
              Quick Actions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => navigate('/pdf-studio')}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                <span>{t.navPdfStudio}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/design-system')}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                <Layers className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                <span>{t.navDesignSystem}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/api-workbench')}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                <Server className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                <span>{t.navApiWorkbench}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/barrierefreiheit')}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                <Accessibility className="w-3.5 h-3.5 text-[var(--theme-accent)]" aria-hidden="true" />
                <span>{t.navAccessibility}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setCommandOpen(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                {theme === 'light' ? (
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{theme === 'light' ? t.themeDark : t.themeLight} Mode</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleHighContrast();
                  setCommandOpen(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer text-left"
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.highContrastToggle} (BITV 2.0)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
