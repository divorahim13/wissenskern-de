'use client';

import React, { useState } from 'react';
import { CheckCircle2, Download, FileCode2, Loader2, ShieldCheck } from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Hinweisbox } from '@/components/ui/Hinweisbox';
import { SEED_ARTICLES } from '@/data/seedArticles';
import type { PdfTagNode, PdfUaBuildReport } from '@/domain/types';

function StudioTreeNode({ node, depth = 0 }: { node: PdfTagNode; depth?: number }) {
  return (
    <li className="list-none">
      <div
        className="flex items-center gap-2 py-1.5 px-3 text-xs border-b border-[var(--theme-border)] hover:bg-[var(--theme-elevation-50)]"
        style={{ paddingLeft: `${depth * 16 + 12}px` }}
      >
        <span className="font-mono-code font-bold text-[var(--theme-accent)]">&lt;{node.role}&gt;</span>
        <span className="text-[var(--theme-text)] truncate">{node.summary}</span>
        <span className="ml-auto font-mono-code text-[11px] text-[var(--theme-muted)] shrink-0">
          Seite {node.pageNumber}
          {typeof node.mcid === 'number' ? ` · MCID ${node.mcid}` : ''}
        </span>
      </div>
      {node.children && node.children.length > 0 && (
        <ul className="m-0 p-0">
          {node.children.map((child) => (
            <StudioTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function PdfStudioPage() {
  const { locale } = usePlatform();
  const [scope, setScope] = useState<'single' | 'bundle'>('bundle');
  const [selectedSlug, setSelectedSlug] = useState<string>(SEED_ARTICLES[0].slug);
  const [includeCoverPage, setIncludeCoverPage] = useState(true);
  const [includeToc, setIncludeToc] = useState(true);
  const [author, setAuthor] = useState('Divo Tarjono · WissensKern Redaktion');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<PdfUaBuildReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const compileReport = async (downloadBinary: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const payload = {
        scope,
        slug: scope === 'single' ? selectedSlug : undefined,
        locale,
        includeCoverPage,
        includeToc,
        author: author.trim() || 'WissensKern DE Redaktion',
      };

      const res = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, responseMode: 'report' }),
      });

      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        throw new Error(j.error ?? 'PDF/UA Compiler Fehler');
      }

      const data = (await res.json()) as { report: PdfUaBuildReport };
      setReport(data.report);

      if (downloadBinary) {
        const binRes = await fetch('/api/export/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, responseMode: 'binary' }),
        });
        const blob = await binRes.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download =
          scope === 'single'
            ? `wissenskern-${selectedSlug}-${locale}-pdfua.pdf`
            : `wissenskern-gesamthandbuch-${locale}-pdfua.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unbekannter Fehler');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="border-b border-[var(--theme-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">pdf-lib + StructTreeBuilder</Badge>
          <Badge tone="success">ISO 14289-1 · PDF/UA-1</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--theme-text)] m-0">
          {locale === 'de'
            ? 'PDF/UA-1 Generator Studio & Strukturbaum-Inspektor'
            : locale === 'en'
              ? 'PDF/UA-1 Generator Studio & Structure Tree Inspector'
              : 'Studio Generator PDF/UA-1 & Inspektor Struktur Tag'}
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-muted)] m-0 max-w-3xl">
          {locale === 'de'
            ? 'Kompilieren Sie einzelne Leitfäden oder das gesamte Handbuch serverseitig in echte binäre PDF/UA-1 Dokumente mit eingebettetem StructTreeRoot, ParentTree, /Lang-Tag und Adobe XMP Metadaten.'
            : locale === 'en'
              ? 'Compile single guides or the entire handbook server-side into tagged PDF/UA-1 binaries containing StructTreeRoot, ParentTree, /Lang catalog entries, and Adobe XMP metadata.'
              : 'Kompilasi artikel tunggal maupun buku panduan lengkap di sisi server menjadi file biner PDF/UA-1 asli dengan StructTreeRoot, ParentTree, tag /Lang, dan metadata XMP.'}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6">
        {/* Left Controls */}
        <section
          aria-label="Compiler Konfiguration"
          className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 rounded-[2px] space-y-4 h-fit"
        >
          <h2 className="text-sm font-bold text-[var(--theme-text)] m-0">
            1. Export-Konfiguration
          </h2>

          <fieldset className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-3 rounded-[2px] m-0 space-y-2">
            <legend className="px-1 text-xs font-mono-code font-semibold">Dokument-Umfang</legend>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="radio"
                name="studio-scope"
                checked={scope === 'bundle'}
                onChange={() => setScope('bundle')}
              />
              <span className="font-medium">Gesamthandbuch ({SEED_ARTICLES.length} Module)</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="radio"
                name="studio-scope"
                checked={scope === 'single'}
                onChange={() => setScope('single')}
              />
              <span className="font-medium">Einzelner Leitfaden</span>
            </label>
          </fieldset>

          {scope === 'single' && (
            <div>
              <label htmlFor="studio-article-select" className="block text-xs font-mono-code mb-1">
                Artikel auswählen
              </label>
              <select
                id="studio-article-select"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
              >
                {SEED_ARTICLES.map((art) => (
                  <option key={art.id} value={art.slug}>
                    [{art.code}] {art.title[locale]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={includeCoverPage}
                onChange={(e) => setIncludeCoverPage(e.target.checked)}
              />
              <span>Deckblatt &amp; Sprach-Metadaten generieren</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={includeToc}
                onChange={(e) => setIncludeToc(e.target.checked)}
              />
              <span>Strukturiertes Inhaltsverzeichnis (L/LI)</span>
            </label>
          </div>

          <div>
            <label htmlFor="studio-author" className="block text-xs font-mono-code mb-1">
              Autor / Metadaten (dc:creator)
            </label>
            <input
              id="studio-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full h-9 px-2.5 text-xs border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
            />
          </div>

          <div className="space-y-2 pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              disabled={busy}
              onClick={() => compileReport(true)}
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              <span>PDF/UA kompilieren &amp; herunterladen</span>
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              disabled={busy}
              onClick={() => compileReport(false)}
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>Nur Strukturbaum &amp; Matterhorn prüfen</span>
            </Button>
          </div>

          {error && (
            <div role="alert" className="p-3 border border-red-600 bg-red-50 text-red-900 text-xs">
              {error}
            </div>
          )}
        </section>

        {/* Right Output & Inspector */}
        <section aria-label="PDF/UA Inspektor Ergebnis" className="space-y-5">
          {!report ? (
            <Hinweisbox variant="info" title="Bereit zur serverseitigen PDF/UA-Kompilierung">
              Klicken Sie links auf <strong>„Nur Strukturbaum &amp; Matterhorn prüfen“</strong> oder{' '}
              <strong>„PDF/UA kompilieren &amp; herunterladen“</strong>, um ein gültiges binäres
              PDF-Dokument inklusive <code>StructTreeRoot</code>, <code>ParentTree</code> und{' '}
              <code>XMP pdfuaid:part=1</code> zu erzeugen.
            </Hinweisbox>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[11px] font-mono-code text-[var(--theme-muted)]">Seiten</div>
                  <div className="text-lg font-mono-code font-bold">{report.pageCount}</div>
                </div>
                <div className="p-3 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[11px] font-mono-code text-[var(--theme-muted)]">Dateigröße</div>
                  <div className="text-lg font-mono-code font-bold">
                    {(report.byteLength / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="p-3 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[11px] font-mono-code text-[var(--theme-muted)]">Catalog /Lang</div>
                  <div className="text-lg font-mono-code font-bold text-[var(--theme-accent)]">
                    {report.lang}
                  </div>
                </div>
                <div className="p-3 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[11px] font-mono-code text-[var(--theme-muted)]">Marked PDF</div>
                  <div className="text-lg font-mono-code font-bold text-[var(--theme-success)]">
                    {String(report.marked)}
                  </div>
                </div>
              </div>

              <div className="border border-[var(--theme-border)] rounded-[2px] overflow-hidden">
                <div className="px-4 py-2.5 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--theme-success)]" aria-hidden="true" />
                  <h2 className="text-sm font-bold m-0">Matterhorn-Protokoll Prüfergebnis</h2>
                </div>
                <div className="divide-y divide-[var(--theme-border)]">
                  {report.matterhornChecks.map((check) => (
                    <div key={check.code} className="px-4 py-2.5 flex items-start gap-3 text-xs">
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--theme-success)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <span className="font-mono-code font-bold text-[var(--theme-accent)] mr-2">
                          [{check.code}]
                        </span>
                        <span className="font-semibold text-[var(--theme-text)]">{check.name}</span>
                        <p className="mt-0.5 text-[var(--theme-muted)] m-0">{check.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[var(--theme-border)] rounded-[2px] overflow-hidden">
                <div className="px-4 py-2.5 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-[var(--theme-accent)]" aria-hidden="true" />
                    <h2 className="text-sm font-bold m-0">Generierter PDF StructTreeRoot</h2>
                  </div>
                  <span className="font-mono-code text-[11px] text-[var(--theme-muted)]">
                    SHA-256: {report.checksumSha256.slice(0, 16)}…
                  </span>
                </div>
                <ul className="m-0 p-0 max-h-[420px] overflow-y-auto bg-[var(--theme-bg)]">
                  <StudioTreeNode node={report.structTree} />
                </ul>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
