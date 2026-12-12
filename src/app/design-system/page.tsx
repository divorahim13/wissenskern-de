'use client';

import React, { useMemo, useState } from 'react';
import { usePlatform } from '@/components/PlatformContext';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { Hinweisbox } from '@/components/ui/Hinweisbox';
import { evaluateWcagContrast } from '@/domain/contrast';

const TOKEN_PAIRS = [
  { name: 'Primary Text / Canvas (Light)', fg: '#09090B', bg: '#FFFFFF' },
  { name: 'Muted Text / Surface (Light)', fg: '#52525B', bg: '#FAFAFA' },
  { name: 'Accent Button / White Ink', fg: '#FFFFFF', bg: '#1D4ED8' },
  { name: 'Primary Text / Canvas (Dark)', fg: '#FAFAFA', bg: '#09090B' },
  { name: 'Muted Text / Surface (Dark)', fg: '#A1A1AA', bg: '#111113' },
];

export default function DesignSystemPage() {
  const { locale } = usePlatform();
  const [fgColor, setFgColor] = useState('#09090B');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  const liveEval = useMemo(() => {
    try {
      return { valid: true as const, data: evaluateWcagContrast(fgColor, bgColor) };
    } catch {
      return { valid: false as const };
    }
  }, [fgColor, bgColor]);

  return (
    <main className="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
      <header className="border-b border-[var(--theme-border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">Payload-Sharp Tokens</Badge>
          <Badge tone="success">WCAG 2.1 AA / BITV 2.0</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight m-0">
          {locale === 'de'
            ? 'Design System, UI-Komponenten & Kontrast-Prüfer'
            : locale === 'en'
              ? 'Design System, Reusable UI Components & Contrast Verifier'
              : 'Design System, Komponen Reusable & Kalkulator Kontras'}
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-muted)] m-0 max-w-3xl">
          {locale === 'de'
            ? 'Wiederverwendbare UI-Bausteine nach Payload-CMS-Designarchitektur ([data-theme="light|dark"], 1px Linienraster) kombiniert mit den Kontrastvorgaben von KERN UX.'
            : 'Reusable architectural UI primitives powered by CSS elevation tokens ([data-theme="light|dark"]) and verified against BITV 2.0 contrast thresholds.'}
        </p>
      </header>

      {/* Live WCAG Contrast Tester */}
      <section aria-labelledby="wcag-tester-heading" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 rounded-[2px] space-y-4">
          <h2 id="wcag-tester-heading" className="text-base font-bold m-0">
            Interaktiver WCAG 2.1 Kontrast-Kalkulator
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="fg-hex" className="block text-xs font-mono-code mb-1">
                Vordergrund (Text)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="fg-picker"
                  type="color"
                  aria-label="Vordergrundfarbe wählen"
                  value={fgColor.length === 7 ? fgColor : '#09090B'}
                  onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                  className="h-9 w-10 border border-[var(--theme-border-strong)] bg-transparent cursor-pointer"
                />
                <input
                  id="fg-hex"
                  type="text"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs font-mono-code border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bg-hex" className="block text-xs font-mono-code mb-1">
                Hintergrund
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bg-picker"
                  type="color"
                  aria-label="Hintergrundfarbe wählen"
                  value={bgColor.length === 7 ? bgColor : '#FFFFFF'}
                  onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                  className="h-9 w-10 border border-[var(--theme-border-strong)] bg-transparent cursor-pointer"
                />
                <input
                  id="bg-hex"
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs font-mono-code border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] text-[var(--theme-text)]"
                />
              </div>
            </div>
          </div>

          {liveEval.valid ? (
            <div
              className="p-4 border border-[var(--theme-border-strong)] rounded-[2px] flex items-center justify-between gap-4"
              style={{ backgroundColor: bgColor, color: fgColor }}
            >
              <div>
                <div className="text-xs font-mono-code uppercase opacity-80">Live Vorschau</div>
                <div className="text-base font-bold">Barrierefreier Beispieltext gemäß BITV 2.0</div>
              </div>
              <div className="text-right font-mono-code shrink-0">
                <div className="text-xl font-bold">{liveEval.data.formatted}</div>
                <div className="text-xs">
                  AA: {liveEval.data.passesAA ? 'PASS' : 'FAIL'} · AAA:{' '}
                  {liveEval.data.passesAAA ? 'PASS' : 'FAIL'}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-red-600 m-0">Bitte gültigen 6-stelligen Hex-Wert eingeben.</p>
          )}
        </div>

        <DataTable
          caption="Verifizierte Design-System Token Paare"
          headers={['Token Paar', 'Werte', 'Kontrast-Ratio']}
          rows={TOKEN_PAIRS.map((pair) => {
            const ev = evaluateWcagContrast(pair.fg, pair.bg);
            return [
              pair.name,
              `${pair.fg} / ${pair.bg}`,
              `${ev.formatted} (${ev.passesAAA ? 'AAA' : ev.passesAA ? 'AA' : 'FAIL'})`,
            ];
          })}
        />
      </section>

      {/* Reusable Components Showcase */}
      <section aria-labelledby="components-showcase" className="space-y-4">
        <h2 id="components-showcase" className="text-base font-bold m-0">
          Wiederverwendbare UI-Komponenten
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 rounded-[2px] space-y-4">
            <p className="font-mono-code text-xs uppercase text-[var(--theme-muted)] m-0">
              Buttons &amp; Badges
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary">Primary Action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">WK-101</Badge>
              <Badge tone="accent">Headless JSON</Badge>
              <Badge tone="success">PDF/UA Valid</Badge>
              <Badge tone="warning">Prüfstelle</Badge>
            </div>
          </div>

          <div className="space-y-3">
            <Hinweisbox variant="info" title="KERN Hinweisbox (Info)">
              Klar strukturierte Hervorhebung für rechtliche Hinweise und Bedienkomponenten.
            </Hinweisbox>
            <Hinweisbox variant="success" title="KERN Hinweisbox (Bestätigung)">
              Erfolgsmeldung nach erfolgreicher REST-API-Validierung oder PDF-Export.
            </Hinweisbox>
          </div>
        </div>

        <Accordion
          items={[
            {
              id: 'ds-acc-1',
              question: 'Wie werden Dark Mode und High-Contrast Mode technisch gesteuert?',
              answer:
                'Über [data-theme="light|dark"] und [data-contrast="standard|high"] Attribute auf dem Wurzelelement <html>, sodass alle Komponenten ohne JavaScript-Neuberechnung über CSS Custom Properties umschalten.',
            },
            {
              id: 'ds-acc-2',
              question: 'Warum nutzt das Design System 2px Radien statt stark gerundeter Karten?',
              answer:
                'Scharfe 1px-Haarlinien und 2px-Radien folgen modernen Entwickler-Dokumentationen wie Payload CMS und verbessern die optische Orientierung bei langen technischen Leitfäden.',
            },
          ]}
        />
      </section>
    </main>
  );
}
