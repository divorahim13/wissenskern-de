'use client';

import React, { useEffect, useState } from 'react';
import { Accessibility, CheckCircle2, Send } from 'lucide-react';
import { usePlatform } from '@/components/PlatformContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Hinweisbox } from '@/components/ui/Hinweisbox';
import type { AccessibilityReportRecord } from '@/domain/types';

export default function BarrierefreiheitPage() {
  const { locale } = usePlatform();
  const [reports, setReports] = useState<AccessibilityReportRecord[]>([]);
  const [pageUrl, setPageUrl] = useState('/');
  const [category, setCategory] = useState<'kontrast' | 'tastatur' | 'screenreader' | 'pdf_ua' | 'sonstiges'>(
    'tastatur',
  );
  const [severity, setSeverity] = useState<'niedrig' | 'mittel' | 'hoch'>('mittel');
  const [description, setDescription] = useState('');
  const [reporterEmail, setReporterEmail] = useState('divo732@gmail.com');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/accessibility-reports')
      .then((res) => res.json())
      .then((data: { reports?: AccessibilityReportRecord[] }) => {
        if (Array.isArray(data.reports)) setReports(data.reports);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/accessibility-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageUrl,
          category,
          severity,
          description,
          reporterEmail,
        }),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? 'Bitte Beschreibung mit mindestens 10 Zeichen eingeben.');
      }

      const data = (await res.json()) as { report: AccessibilityReportRecord };
      setReports((prev) => [data.report, ...prev]);
      setDescription('');
      setSubmittedMsg(
        `Meldung ${data.report.id} erfolgreich an die Prüfstelle (${data.report.reporterEmail}) übermittelt.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Fehler beim Absenden');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      <header className="border-b border-[var(--theme-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">BITV 2.0 Konform</Badge>
          <Badge tone="accent">WCAG 2.1 Level AA</Badge>
          <Badge tone="neutral">PDF/UA (ISO 14289-1)</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight m-0">
          {locale === 'de'
            ? 'Erklärung zur Barrierefreiheit'
            : locale === 'en'
              ? 'Accessibility Statement (BITV 2.0 / WCAG 2.1 AA)'
              : 'Pernyataan Aksesibilitas Digital (BITV 2.0 / WCAG 2.1 AA)'}
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-muted)] m-0 max-w-3xl">
          WissensKern DE verpflichtet sich, die zentrale Wissensplattform sowie alle generierten
          PDF-Dokumente im Einklang mit BITV 2.0, EN 301 549 und ISO 14289-1 barrierefrei
          bereitzustellen.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section aria-labelledby="compliance-status" className="space-y-4">
          <h2 id="compliance-status" className="text-base font-bold m-0 flex items-center gap-2">
            <Accessibility className="w-4 h-4 text-[var(--theme-accent)]" aria-hidden="true" />
            <span>Stand der Vereinbarkeit &amp; Prüfmethodik</span>
          </h2>

          <Hinweisbox variant="success" title="Vollständig vereinbar mit BITV 2.0 / WCAG 2.1 AA">
            Diese Anwendung wird bei jedem Commit automatisiert mit{' '}
            <code>@axe-core/playwright</code> auf Kontraste (&gt;= 4,5:1), Landmark-Struktur,
            Formular-Labels und Tastatur-Fokus geprüft.
          </Hinweisbox>

          <ul className="m-0 p-4 border border-[var(--theme-border)] bg-[var(--theme-surface)] space-y-2.5 text-sm list-none">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--theme-success)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Skip-to-Content Sprungmarke und vollständige Tastaturnavigation (Tab, Strg+K).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--theme-success)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Zuschaltbarer Hochkontrast-Modus (Kontrast+) sowie Light/Dark Mode.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--theme-success)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Alle exportierten PDFs enthalten Catalog /Lang, MarkInfo und StructTreeRoot.</span>
            </li>
          </ul>

          <div className="border border-[var(--theme-border)] bg-[var(--theme-bg)] rounded-[2px] overflow-hidden">
            <div className="px-4 py-2.5 bg-[var(--theme-surface)] border-b border-[var(--theme-border)] text-xs font-mono-code font-semibold">
              Aktuelle Meldungen &amp; Prüfprotokolle ({reports.length})
            </div>
            <ul className="m-0 p-0 divide-y divide-[var(--theme-border)]">
              {reports.map((rep) => (
                <li key={rep.id} className="p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code font-bold text-[var(--theme-accent)]">
                      {rep.id} · {rep.category} ({rep.severity})
                    </span>
                    <Badge tone="neutral">{rep.status}</Badge>
                  </div>
                  <p className="m-0 text-[var(--theme-text)]">{rep.description}</p>
                  <div className="font-mono-code text-[11px] text-[var(--theme-muted)]">
                    Route: {rep.pageUrl} · Kontakt: {rep.reporterEmail}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="report-barrier-heading"
          className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 rounded-[2px] h-fit space-y-4"
        >
          <h2 id="report-barrier-heading" className="text-base font-bold m-0">
            Barriere melden (Feedback-Formular)
          </h2>
          <p className="text-xs text-[var(--theme-muted)] m-0">
            Kontakt-Ansprechpartner für Barrierefreiheit:{' '}
            <a href="mailto:divo732@gmail.com" className="font-mono-code text-[var(--theme-accent)]">
              divo732@gmail.com
            </a>
          </p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="report-url" className="block text-xs font-mono-code mb-1">
                Betroffene URL / Ansicht
              </label>
              <input
                id="report-url"
                type="text"
                required
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="report-category" className="block text-xs font-mono-code mb-1">
                  Kategorie
                </label>
                <select
                  id="report-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as 'kontrast' | 'tastatur' | 'screenreader' | 'pdf_ua' | 'sonstiges',
                    )
                  }
                  className="w-full h-9 px-2.5 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                >
                  <option value="tastatur">Tastaturbedienung</option>
                  <option value="kontrast">Kontrast / Farben</option>
                  <option value="screenreader">Screenreader / ARIA</option>
                  <option value="pdf_ua">PDF/UA Export</option>
                  <option value="sonstiges">Sonstiges</option>
                </select>
              </div>

              <div>
                <label htmlFor="report-severity" className="block text-xs font-mono-code mb-1">
                  Dringlichkeit
                </label>
                <select
                  id="report-severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as 'niedrig' | 'mittel' | 'hoch')}
                  className="w-full h-9 px-2.5 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
                >
                  <option value="niedrig">Niedrig</option>
                  <option value="mittel">Mittel</option>
                  <option value="hoch">Hoch</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="report-email" className="block text-xs font-mono-code mb-1">
                Rückmelde-E-Mail
              </label>
              <input
                id="report-email"
                type="email"
                required
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
              />
            </div>

            <div>
              <label htmlFor="report-desc" className="block text-xs font-mono-code mb-1">
                Beschreibung der Barriere (mind. 10 Zeichen)
              </label>
              <textarea
                id="report-desc"
                rows={4}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Beschreiben Sie den Prüfschritt oder das Problem…"
                className="w-full p-3 text-sm border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)] rounded-[2px]"
              />
            </div>

            <Button type="submit" variant="primary" size="md" disabled={submitting}>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Wird gesendet…' : 'Meldung absenden'}</span>
            </Button>

            {submittedMsg && (
              <Hinweisbox variant="success" title="Bestätigung">
                {submittedMsg}
              </Hinweisbox>
            )}
            {errorMsg && (
              <div role="alert" className="p-3 border border-red-600 bg-red-50 text-red-900 text-xs">
                {errorMsg}
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
