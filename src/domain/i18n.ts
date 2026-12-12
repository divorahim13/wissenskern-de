import type { ArticleCategory, AudienceRole, Locale } from '@/domain/types';

export interface UiDictionary {
  brandTag: string;
  brandSubtitle: string;
  skipToContent: string;
  navKnowledge: string;
  navDesignSystem: string;
  navPdfStudio: string;
  navApiWorkbench: string;
  navAccessibility: string;
  searchPlaceholder: string;
  commandShortcut: string;
  allCategories: string;
  allAudiences: string;
  exportPdfBtn: string;
  editModeRead: string;
  editModeWrite: string;
  onThisPage: string;
  cacheInspector: string;
  pdfReadyBadge: string;
  readingTimeSuffix: string;
  versionLabel: string;
  updatedLabel: string;
  highContrastToggle: string;
  themeLight: string;
  themeDark: string;
  articlesCountLabel: string;
  emptySearch: string;
  modalExportTitle: string;
  modalExportSubtitle: string;
  scopeSingle: string;
  scopeBundle: string;
  includeCover: string;
  includeToc: string;
  authorField: string;
  compileAndDownload: string;
  inspectTagTree: string;
  matterhornTitle: string;
  footerCopyright: string;
  footerSupport: string;
  categoryLabels: Record<ArticleCategory, string>;
  audienceLabels: Record<AudienceRole, string>;
}

const DE: UiDictionary = {
  brandTag: 'WissensKern.DE',
  brandSubtitle: 'Zentrale Wissensplattform · BITV 2.0 & PDF/UA-1',
  skipToContent: 'Direkt zum Hauptinhalt springen',
  navKnowledge: 'Wissensbasis',
  navDesignSystem: 'Design System',
  navPdfStudio: 'PDF/UA Studio',
  navApiWorkbench: 'REST & Cache API',
  navAccessibility: 'Barrierefreiheit',
  searchPlaceholder: 'Leitfäden, Codes oder FAQ durchsuchen…',
  commandShortcut: 'Strg+K',
  allCategories: 'Alle Typen',
  allAudiences: 'Alle Rollen',
  exportPdfBtn: 'Als PDF/UA generieren',
  editModeRead: 'Lesemodus',
  editModeWrite: 'Live-Redaktion (Headless)',
  onThisPage: 'Auf dieser Seite',
  cacheInspector: 'HTTP Cache & ETag',
  pdfReadyBadge: 'PDF/UA Geprüft',
  readingTimeSuffix: 'Min. Lesezeit',
  versionLabel: 'Version',
  updatedLabel: 'Aktualisiert',
  highContrastToggle: 'Kontrast+',
  themeLight: 'Hell',
  themeDark: 'Dunkel',
  articlesCountLabel: 'Dokumente',
  emptySearch: 'Keine passenden Einträge für diesen Filter gefunden.',
  modalExportTitle: 'Tagged PDF/UA-1 Generierung',
  modalExportSubtitle: 'Serverseitiger Strukturbaum-Compiler nach ISO 14289-1 & Matterhorn-Protokoll',
  scopeSingle: 'Aktueller Artikel',
  scopeBundle: 'Gesamthandbuch (Alle Artikel)',
  includeCover: 'Deckblatt & Sprach-Metadaten (/Lang) einbetten',
  includeToc: 'Strukturiertes Inhaltsverzeichnis (L / LI) erzeugen',
  authorField: 'Herausgeber / Redaktion',
  compileAndDownload: 'PDF/UA kompilieren & herunterladen',
  inspectTagTree: 'Strukturbaum (StructTreeRoot) prüfen',
  matterhornTitle: 'Matterhorn-Protokoll Automatik-Prüfung',
  footerCopyright: '© 2026 devdivo.my.id · Divo Khairul Rahim Tarjono',
  footerSupport: 'Barriere melden & Support',
  categoryLabels: {
    leitfaden: 'Leitfaden',
    hilfetext: 'Hilfetext',
    faq: 'FAQ',
    richtlinie: 'Richtlinie',
  },
  audienceLabels: {
    redaktion: 'Redaktion',
    entwicklung: 'Entwicklung',
    pruefstelle: 'Prüfstelle',
    alle: 'Alle Teams',
  },
};

const EN: UiDictionary = {
  brandTag: 'WissensKern.DE',
  brandSubtitle: 'Central Knowledge Platform · BITV 2.0 & PDF/UA-1',
  skipToContent: 'Skip to main content',
  navKnowledge: 'Knowledge Base',
  navDesignSystem: 'Design System',
  navPdfStudio: 'PDF/UA Studio',
  navApiWorkbench: 'REST & Cache API',
  navAccessibility: 'Accessibility',
  searchPlaceholder: 'Search guides, codes, or FAQs…',
  commandShortcut: 'Ctrl+K',
  allCategories: 'All Types',
  allAudiences: 'All Roles',
  exportPdfBtn: 'Generate PDF/UA',
  editModeRead: 'Reader View',
  editModeWrite: 'Live Editorial (Headless)',
  onThisPage: 'On this page',
  cacheInspector: 'HTTP Cache & ETag',
  pdfReadyBadge: 'PDF/UA Verified',
  readingTimeSuffix: 'min read',
  versionLabel: 'Version',
  updatedLabel: 'Updated',
  highContrastToggle: 'Contrast+',
  themeLight: 'Light',
  themeDark: 'Dark',
  articlesCountLabel: 'Documents',
  emptySearch: 'No matching documents found for this filter.',
  modalExportTitle: 'Tagged PDF/UA-1 Compilation',
  modalExportSubtitle: 'Server-side StructTreeRoot compiler following ISO 14289-1 & Matterhorn Protocol',
  scopeSingle: 'Current Article',
  scopeBundle: 'Complete Handbook (All Articles)',
  includeCover: 'Include cover page & language metadata (/Lang)',
  includeToc: 'Generate structured table of contents (L / LI)',
  authorField: 'Author / Editorial Team',
  compileAndDownload: 'Compile & Download PDF/UA',
  inspectTagTree: 'Inspect PDF StructTreeRoot',
  matterhornTitle: 'Matterhorn Protocol Automated Checks',
  footerCopyright: '© 2026 devdivo.my.id · Divo Khairul Rahim Tarjono',
  footerSupport: 'Report Barrier & Support',
  categoryLabels: {
    leitfaden: 'Guide',
    hilfetext: 'Help Text',
    faq: 'FAQ',
    richtlinie: 'Guideline',
  },
  audienceLabels: {
    redaktion: 'Editorial',
    entwicklung: 'Engineering',
    pruefstelle: 'Audit Office',
    alle: 'All Teams',
  },
};

const ID: UiDictionary = {
  brandTag: 'WissensKern.DE',
  brandSubtitle: 'Platform Pengetahuan Pusat · BITV 2.0 & PDF/UA-1',
  skipToContent: 'Langsung ke konten utama',
  navKnowledge: 'Pusat Pengetahuan',
  navDesignSystem: 'Design System',
  navPdfStudio: 'Studio PDF/UA',
  navApiWorkbench: 'REST & Cache API',
  navAccessibility: 'Aksesibilitas',
  searchPlaceholder: 'Cari panduan, kode dokumen, atau FAQ…',
  commandShortcut: 'Ctrl+K',
  allCategories: 'Semua Tipe',
  allAudiences: 'Semua Peran',
  exportPdfBtn: 'Buat PDF/UA Sekarang',
  editModeRead: 'Mode Baca',
  editModeWrite: 'Editor Langsung (Headless)',
  onThisPage: 'Di Halaman Ini',
  cacheInspector: 'HTTP Cache & ETag',
  pdfReadyBadge: 'Terverifikasi PDF/UA',
  readingTimeSuffix: 'menit baca',
  versionLabel: 'Versi',
  updatedLabel: 'Diperbarui',
  highContrastToggle: 'Kontras+',
  themeLight: 'Terang',
  themeDark: 'Gelap',
  articlesCountLabel: 'Dokumen',
  emptySearch: 'Tidak ada dokumen yang cocok dengan filter ini.',
  modalExportTitle: 'Kompilasi Tagged PDF/UA-1',
  modalExportSubtitle: 'Compiler StructTreeRoot di server sesuai standar ISO 14289-1 & Protokol Matterhorn',
  scopeSingle: 'Artikel Saat Ini',
  scopeBundle: 'Buku Panduan Lengkap (Semua Artikel)',
  includeCover: 'Sertakan sampul & metadata bahasa (/Lang)',
  includeToc: 'Buat daftar isi terstruktur (tag L / LI)',
  authorField: 'Penulis / Tim Redaksi',
  compileAndDownload: 'Kompilasi & Unduh PDF/UA',
  inspectTagTree: 'Periksa Struktur Tag PDF',
  matterhornTitle: 'Pemeriksaan Otomatis Protokol Matterhorn',
  footerCopyright: '© 2026 devdivo.my.id · Divo Khairul Rahim Tarjono',
  footerSupport: 'Lapor Kendala Akses & Dukungan',
  categoryLabels: {
    leitfaden: 'Panduan',
    hilfetext: 'Teks Bantuan',
    faq: 'FAQ',
    richtlinie: 'Kebijakan',
  },
  audienceLabels: {
    redaktion: 'Redaksi',
    entwicklung: 'Pengembang',
    pruefstelle: 'Tim Audit',
    alle: 'Semua Tim',
  },
};

export const DICTIONARY: Record<Locale, UiDictionary> = {
  de: DE,
  en: EN,
  id: ID,
};
