'use client';

import React, { useState } from 'react';
import { Play, Server } from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface PresetRequest {
  id: string;
  method: 'GET';
  label: string;
  url: string;
  conditional?: boolean;
}

const PRESETS: PresetRequest[] = [
  { id: 'list', method: 'GET', label: 'Alle Artikel abrufen', url: '/api/articles?locale=de' },
  {
    id: 'single',
    method: 'GET',
    label: 'Einzelartikel (WK-101) + ETag',
    url: '/api/articles/bitv-2-0-web-richtlinien',
  },
  {
    id: 'conditional',
    method: 'GET',
    label: 'If-None-Match -> HTTP 304 Test',
    url: '/api/articles/bitv-2-0-web-richtlinien',
    conditional: true,
  },
  { id: 'search', method: 'GET', label: 'Volltextsuche (q=PDF)', url: '/api/search?q=PDF&locale=de' },
  { id: 'openapi', method: 'GET', label: 'OpenAPI 3.1 Spezifikation', url: '/api/openapi' },
  { id: 'health', method: 'GET', label: 'System Health', url: '/api/health' },
];

export default function ApiWorkbenchPage() {
  const { locale } = usePlatform();
  const [activeId, setActiveId] = useState<string>('list');
  const [status, setStatus] = useState<number | null>(null);
  const [latency, setLatency] = useState<string>('—');
  const [headersDump, setHeadersDump] = useState<Record<string, string>>({});
  const [bodyDump, setBodyDump] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const runPreset = async (preset: PresetRequest) => {
    setActiveId(preset.id);
    setLoading(true);
    const start = performance.now();

    try {
      const headers: Record<string, string> = {};
      if (preset.conditional) {
        const prime = await fetch(preset.url);
        const currentEtag = prime.headers.get('ETag');
        if (currentEtag) headers['If-None-Match'] = currentEtag;
      }

      const res = await fetch(preset.url, { headers });
      const ms = (performance.now() - start).toFixed(2);
      setLatency(`${ms} ms`);
      setStatus(res.status);

      const selectedHeaders: Record<string, string> = {};
      for (const key of ['etag', 'cache-control', 'x-wissenskern-cache', 'content-type']) {
        const val = res.headers.get(key);
        if (val) selectedHeaders[key] = val;
      }
      setHeadersDump(selectedHeaders);

      if (res.status === 304) {
        setBodyDump('// HTTP 304 Not Modified — Nutzlast aus Client-Cache wiederverwendet (0 Bytes übertragen).');
      } else {
        const json = await res.json();
        setBodyDump(JSON.stringify(json, null, 2));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="border-b border-[var(--theme-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">REST / JSON + Zod</Badge>
          <Badge tone="success">SHA-256 ETag Caching</Badge>
          <Badge tone="neutral">OpenAPI 3.1</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight m-0">
          {locale === 'de'
            ? 'Headless REST-API & HTTP Caching Workbench'
            : locale === 'en'
              ? 'Headless REST API & HTTP Caching Workbench'
              : 'Workbench REST API Headless & HTTP ETag Caching'}
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-muted)] m-0 max-w-3xl">
          Testen Sie alle JSON-Endpunkte live inklusive konditionaler{' '}
          <code>If-None-Match</code> Caching-Antworten (HTTP 304 Not Modified) und OpenAPI-Vertrag.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-6">
        <section
          aria-label="API Endpunkte"
          className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 rounded-[2px] space-y-2 h-fit"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--theme-border)]">
            <Server className="w-4 h-4 text-[var(--theme-accent)]" aria-hidden="true" />
            <h2 className="text-sm font-bold m-0">Verfügbare Endpunkte</h2>
          </div>

          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => runPreset(preset)}
              className={`w-full text-left p-3 border rounded-[2px] cursor-pointer transition-colors ${
                activeId === preset.id
                  ? 'bg-[var(--theme-bg)] border-[var(--theme-accent)]'
                  : 'bg-[var(--theme-bg)] border-[var(--theme-border)] hover:bg-[var(--theme-elevation-50)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-[11px] font-bold text-[var(--theme-accent)]">
                  {preset.method}
                </span>
                <Play className="w-3 h-3 text-[var(--theme-muted)]" aria-hidden="true" />
              </div>
              <div className="mt-1 text-xs font-semibold text-[var(--theme-text)]">{preset.label}</div>
              <div className="mt-0.5 font-mono-code text-[11px] text-[var(--theme-muted)] truncate">
                {preset.url}
              </div>
            </button>
          ))}
        </section>

        <section
          aria-label="API Antwort Inspektor"
          className="border border-[var(--theme-border)] bg-[var(--theme-bg)] rounded-[2px] overflow-hidden"
        >
          <div className="px-4 py-3 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge tone={status === 304 ? 'success' : status === 200 ? 'accent' : 'neutral'}>
                Status: {status ?? '—'}
              </Badge>
              <span className="font-mono-code text-xs text-[var(--theme-muted)]">
                Latenz: {latency}
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={loading}
              onClick={() => {
                const found = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0];
                runPreset(found);
              }}
            >
              Anfrage erneut senden
            </Button>
          </div>

          <div className="p-4 border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
            <div className="text-[11px] font-mono-code uppercase text-[var(--theme-muted)] mb-1.5">
              HTTP Response Headers
            </div>
            <pre className="m-0 font-mono-code text-xs text-[var(--theme-text)] overflow-x-auto">
              {Object.keys(headersDump).length > 0
                ? JSON.stringify(headersDump, null, 2)
                : 'Wählen Sie links einen Endpunkt aus…'}
            </pre>
          </div>

          <div className="p-4">
            <div className="text-[11px] font-mono-code uppercase text-[var(--theme-muted)] mb-1.5">
              JSON Response Body
            </div>
            <pre className="m-0 font-mono-code text-xs text-[var(--theme-text)] max-h-[460px] overflow-auto">
              {bodyDump || '// Noch keine Antwort geladen.'}
            </pre>
          </div>
        </section>
      </div>
    </main>
  );
}
