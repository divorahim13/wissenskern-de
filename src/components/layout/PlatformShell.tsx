'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Contrast, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { usePlatform } from '@/components/PlatformContext';
import type { Locale } from '@/domain/types';

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t, theme, toggleTheme, highContrast, toggleHighContrast, setCommandOpen } =
    usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t.navKnowledge },
    { href: '/pdf-studio', label: t.navPdfStudio },
    { href: '/design-system', label: t.navDesignSystem },
    { href: '/api-workbench', label: t.navApiWorkbench },
    { href: '/barrierefreiheit', label: t.navAccessibility },
  ];

  const locales: Locale[] = ['de', 'en', 'id'];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--theme-bg)] text-[var(--theme-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--theme-accent)] focus:text-white focus:text-sm focus:font-semibold focus:rounded-[2px]"
      >
        {t.skipToContent}
      </a>

      <header className="sticky top-0 z-40 h-14 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]">
        <div className="max-w-[1440px] mx-auto h-full px-4 lg:px-6 flex items-center justify-between gap-3">
          {/* Left: Sharp Payload-inspired Brand Monogram + Primary Nav */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--theme-text)] no-underline shrink-0"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeWidth="2" />
                <path d="M7 7L12 12L7 17" stroke="currentColor" strokeWidth="2" />
                <rect x="13" y="15" width="4" height="2" fill="var(--theme-accent)" />
              </svg>
              <span className="font-mono-code text-sm font-bold tracking-tight">
                {t.brandTag}
              </span>
            </Link>

            <nav aria-label="Hauptnavigation" className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors no-underline whitespace-nowrap ${
                      active
                        ? 'bg-[var(--theme-elevation-50)] text-[var(--theme-text)] border-[var(--theme-border-strong)] font-semibold'
                        : 'border-transparent text-[var(--theme-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Command Palette + Locale Switcher + Contrast + Theme */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 h-8 px-2.5 text-xs text-[var(--theme-muted)] bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] hover:text-[var(--theme-text)] rounded-[2px] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only">{t.searchPlaceholder}</span>
              <span aria-hidden="true" className="hidden md:inline max-w-[140px] truncate">
                {t.searchPlaceholder}
              </span>
              <kbd
                aria-hidden="true"
                className="font-mono-code text-[10px] px-1 py-0.5 bg-[var(--theme-elevation-50)] border border-[var(--theme-border)] text-[var(--theme-text)]"
              >
                {t.commandShortcut}
              </kbd>
            </button>

            <div
              role="group"
              aria-label="Sprachauswahl"
              className="inline-flex border border-[var(--theme-border-strong)] rounded-[2px] overflow-hidden"
            >
              {locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  aria-pressed={locale === loc}
                  className={`h-8 px-2 text-[11px] font-mono-code uppercase cursor-pointer transition-colors ${
                    locale === loc
                      ? 'bg-[var(--theme-accent-bg)] text-[var(--theme-accent-ink)] font-bold'
                      : 'bg-[var(--theme-bg)] text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)]'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleHighContrast}
              aria-pressed={highContrast}
              title="BITV 2.0 Contrast+"
              className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-mono-code border rounded-[2px] cursor-pointer ${
                highContrast
                  ? 'bg-[var(--theme-accent-bg)] text-[var(--theme-accent-ink)] border-[var(--theme-accent-bg)]'
                  : 'bg-[var(--theme-bg)] text-[var(--theme-text)] border-[var(--theme-border-strong)] hover:bg-[var(--theme-elevation-50)]'
              }`}
            >
              <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only">BITV 2.0 </span>
              <span>{t.highContrastToggle}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle-btn"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-mono-code bg-[var(--theme-bg)] text-[var(--theme-text)] border border-[var(--theme-border-strong)] hover:bg-[var(--theme-elevation-50)] rounded-[2px] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="sr-only">Theme: </span>
              <span>{theme === 'light' ? t.themeLight : t.themeDark}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Mobile Navigation"
              className="lg:hidden inline-flex items-center justify-center h-8 w-8 border border-[var(--theme-border-strong)] rounded-[2px] bg-[var(--theme-bg)] text-[var(--theme-text)] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation Drawer"
            className="lg:hidden border-b border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3 space-y-1"
          >
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 text-sm rounded-[2px] border no-underline ${
                    active
                      ? 'bg-[var(--theme-elevation-50)] border-[var(--theme-border-strong)] font-semibold text-[var(--theme-text)]'
                      : 'border-transparent text-[var(--theme-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCommandOpen(true);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--theme-text)] border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] rounded-[2px]"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{t.searchPlaceholder}</span>
            </button>
          </nav>
        )}
      </header>

      <div id="main-content" className="flex-1">
        {children}
      </div>

      <footer className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--theme-muted)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-mono-code text-[var(--theme-text)] font-medium">
              {t.footerCopyright}
            </span>
            <span>{t.brandSubtitle}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/barrierefreiheit"
              className="text-[var(--theme-accent)] hover:underline font-medium"
            >
              {t.footerSupport}
            </Link>
            <a href="mailto:divo732@gmail.com" className="font-mono-code text-[var(--theme-text)] hover:underline">
              divo732@gmail.com
            </a>
          </div>
        </div>
      </footer>

      <CommandPalette />
    </div>
  );
}
