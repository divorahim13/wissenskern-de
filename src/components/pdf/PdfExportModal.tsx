'use client';

import React, { useState } from 'react';
import { CheckCircle2, Download, FileCode2, Loader2, ShieldCheck, X } from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { PdfTagNode, PdfUaBuildReport } from '@/domain/types';

export interface PdfExportModalProps {
  open: boolean;
  onClose: () => void;
  activeSlug?: string;
  activeTitle?: string;
}

function TagTreeBranch({ node, depth = 0 }: { node: PdfTagNode; depth?: number }) {
  return (
    <li className="list-none">
      <div
        className="flex items-center gap-2 py-1 px-2 text-xs border-b border-[var(--theme-border)] hover:bg-[var(--theme-elevation-50)]"
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        <span className="font-mono-code font-bold text-[var(--theme-accent)]">&lt;{node.role}&gt;</span>
        <span className="text-[var(--theme-text)] truncate">{node.summary}</span>
        <span className="ml-auto font-mono-code text-[10px] text-[var(--theme-muted)] shrink-0">
          p.{node.pageNumber}
          {typeof node.mcid === 'number' ? ` · mcid:${node.mcid}` : ''}
        </span>
      </div>
      {node.children && node.children.length > 0 && (
        <ul className="m-0 p-0">
          {node.children.map((child) => (
            <TagTreeBranch key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function PdfExportModal({ open, onClose, activeSlug, activeTitle }: PdfExportModalProps) {
  const { locale, t } = usePlatform();
  const [scope, setScope] = useState<'single' | 'bundle'>(activeSlug ? 'single' : 'bundle');
  const [includeCoverPage, setIncludeCoverPage] = useState(true);
  const [includeToc, setIncludeToc] = useState(true);
  const [author, setAuthor] = useState('Divo Tarjono · WissensKern Redaktion');
  const [compiling, setCompiling] = useState(false);
  const [stageText, setStageText] = useState('');
  const [report, setReport] = useState<PdfUaBuildReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const runCompile = async (downloadBinary: boolean) => {
    setCompiling(true);
    setError(null);
    setStageText('1/3 Schema-Validierung & Inhalts-Normalisierung…');

    try {
      const payload = {
        scope,
        slug: scope === 'single' ? activeSlug : undefined,
        locale,
        includeCoverPage,
        includeToc,
        author: author.trim() || 'WissensKern DE Redaktion',
      };

      setStageText('2/3 StructTreeRoot & XMP pdfuaid:part=1 Compiler…');
      const reportRes = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, responseMode: 'report' }),
      });

      if (!reportRes.ok) {
        const errJson = (await reportRes.json()) as { error?: string };
        throw new Error(errJson.error ?? 'PDF report compilation failed');
      }

      const reportJson = (await reportRes.json()) as { report: PdfUaBuildReport };
      setReport(reportJson.report);

      if (downloadBinary) {
        setStageText('3/3 Binär-Stream (application/pdf) generieren…');
        const binRes = await fetch('/api/export/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, responseMode: 'binary' }),
        });

        if (!binRes.ok) {
          throw new Error('Binary PDF stream failed');
        }

        const blob = await binRes.blob();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download =
          scope === 'single' && activeSlug
            ? `wissenskern-${activeSlug}-${locale}-pdfua.pdf`
            : `wissenskern-gesamthandbuch-${locale}-pdfua.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
      }
      setStageText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF Export Fehler');
      setStageText('');
    } finally {
      setCompiling(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] rounded-[2px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--theme-border)] bg-[var(--theme-surface)]">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="accent">ISO 14289-1 · PDF/UA-1</Badge>
              <Badge tone="success">BITV 2.0</Badge>
            </div>
            <h2 id="pdf-export-modal-title" className="mt-2 text-base font-bold text-[var(--theme-text)] m-0">
              {t.modalExportTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-muted)] m-0">{t.modalExportSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Modal schließen"
            className="p-1.5 text-[var(--theme-muted)] hover:text-[var(--theme-text)] border border-transparent hover:border-[var(--theme-border)] rounded-[2px] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <fieldset className="border border-[var(--theme-border)] p-3.5 rounded-[2px] m-0">
              <legend className="px-1 text-xs font-mono-code font-semibold text-[var(--theme-text)]">
                Export-Umfang
              </legend>
              <div className="space-y-2 mt-1">
                {activeSlug && (
                  <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="pdf-scope"
                      checked={scope === 'single'}
                      onChange={() => setScope('single')}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-medium text-[var(--theme-text)] block">{t.scopeSingle}</span>
                      <span className="text-xs text-[var(--theme-muted)] line-clamp-1">{activeTitle}</span>
                    </span>
                  </label>
                )}
                <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="pdf-scope"
                    checked={scope === 'bundle'}
                    onChange={() => setScope('bundle')}
                    className="mt-1"
                  />
                  <span className="font-medium text-[var(--theme-text)]">{t.scopeBundle}</span>
                </label>
              </div>
            </fieldset>

            <div className="border border-[var(--theme-border)] p-3.5 rounded-[2px] space-y-2.5">
              <label className="flex items-center gap-2 text-xs text-[var(--theme-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCoverPage}
                  onChange={(e) => setIncludeCoverPage(e.target.checked)}
                />
                <span>{t.includeCover}</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--theme-text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeToc}
                  onChange={(e) => setIncludeToc(e.target.checked)}
                />
                <span>{t.includeToc}</span>
              </label>
              <div>
                <label
                  htmlFor="pdf-author-input"
                  className="block text-[11px] font-mono-code text-[var(--theme-muted)] mb-1"
                >
                  {t.authorField}
                </label>
                <input
                  id="pdf-author-input"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full h-8 px-2.5 text-xs border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons + Live Progress */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="md"
              disabled={compiling}
              onClick={() => runCompile(true)}
            >
              {compiling ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t.compileAndDownload}</span>
            </Button>

            <Button
              variant="secondary"
              size="md"
              disabled={compiling}
              onClick={() => runCompile(false)}
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.inspectTagTree}</span>
            </Button>

            {stageText && (
              <span className="font-mono-code text-xs text-[var(--theme-accent)]">{stageText}</span>
            )}
          </div>

          {error && (
            <div role="alert" className="p-3 border border-red-600 bg-red-50 text-red-900 text-xs rounded-[2px]">
              {error}
            </div>
          )}

          {/* Inspector Output */}
          {report && (
            <div className="space-y-4 border-t border-[var(--theme-border)] pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[10px] font-mono-code uppercase text-[var(--theme-muted)]">Lang</div>
                  <div className="font-mono-code text-sm font-bold">{report.lang}</div>
                </div>
                <div className="p-2.5 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[10px] font-mono-code uppercase text-[var(--theme-muted)]">Pages / Size</div>
                  <div className="font-mono-code text-sm font-bold">
                    {report.pageCount} S. · {(report.byteLength / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="p-2.5 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[10px] font-mono-code uppercase text-[var(--theme-muted)]">Catalog MarkInfo</div>
                  <div className="font-mono-code text-sm font-bold text-[var(--theme-success)]">
                    Marked: {String(report.marked)}
                  </div>
                </div>
                <div className="p-2.5 border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                  <div className="text-[10px] font-mono-code uppercase text-[var(--theme-muted)]">SHA-256</div>
                  <div className="font-mono-code text-xs font-semibold truncate">
                    {report.checksumSha256.slice(0, 14)}…
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-[var(--theme-border)] rounded-[2px] overflow-hidden">
                  <div className="px-3 py-2 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--theme-success)]" aria-hidden="true" />
                    <span className="text-xs font-semibold">{t.matterhornTitle}</span>
                  </div>
                  <ul className="m-0 p-0 divide-y divide-[var(--theme-border)] max-h-60 overflow-y-auto">
                    {report.matterhornChecks.map((chk) => (
                      <li key={chk.code} className="px-3 py-2 text-xs flex items-start gap-2">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[var(--theme-success)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--theme-text)]">
                            <span className="font-mono-code mr-1.5 text-[var(--theme-accent)]">
                              [{chk.code}]
                            </span>
                            {chk.name}
                          </div>
                          <div className="text-[var(--theme-muted)]">{chk.detail}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-[var(--theme-border)] rounded-[2px] overflow-hidden">
                  <div className="px-3 py-2 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-[var(--theme-accent)]" aria-hidden="true" />
                    <span className="text-xs font-semibold">PDF StructTreeRoot Inspector</span>
                  </div>
                  <ul className="m-0 p-0 max-h-60 overflow-y-auto">
                    <TagTreeBranch node={report.structTree} />
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
