import type { AccessibilityReportRecord, KnowledgeArticle } from '@/domain/types';

export const SEED_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-101',
    code: 'WK-101',
    slug: 'bitv-2-0-web-richtlinien',
    category: 'leitfaden',
    audience: 'alle',
    version: '2.4.0',
    updatedAt: '2026-12-10T09:30:00Z',
    pdfUaCompliant: true,
    readingMinutes: 6,
    tags: ['BITV 2.0', 'WCAG 2.1 AA', 'Kontrast', 'Tastatur'],
    title: {
      de: 'Barrierefreie Web-Oberflächen gemäß BITV 2.0 & WCAG 2.1 AA',
      en: 'Accessible Web Interfaces Compliant with BITV 2.0 & WCAG 2.1 AA',
      id: 'Antarmuka Web Aksesibel Sesuai Standar BITV 2.0 & WCAG 2.1 AA',
    },
    summary: {
      de: 'Verbindlicher Praxisleitfaden für Kontrastwerte, Tastaturnavigation, semantische Landmarks und Screenreader-Kompatibilität in öffentlichen Wissensportalen.',
      en: 'Mandatory practical guide covering contrast ratios, keyboard navigation, semantic landmarks, and screen reader compatibility for public knowledge portals.',
      id: 'Panduan praktis wajib mengenai rasio kontras, navigasi keyboard, landmark semantik, dan kompatibilitas screen reader untuk portal pengetahuan publik.',
    },
    blocks: [
      {
        id: 'b101-1',
        type: 'heading',
        level: 2,
        text: {
          de: '1. Grundlagen der digitalen Barrierefreiheit in Deutschland',
          en: '1. Foundations of Digital Accessibility in Germany',
          id: '1. Dasar Aksesibilitas Digital di Jerman',
        },
      },
      {
        id: 'b101-2',
        type: 'paragraph',
        text: {
          de: 'Gemäß Barrierefreie-Informationstechnik-Verordnung (BITV 2.0) und EN 301 549 müssen zentrale Wissensplattformen so gestaltet werden, dass sämtliche Leitfäden, Hilfetexte und PDF-Exporte ohne Einschränkung per Tastatur, Screenreader oder Vergrößerungssoftware nutzbar sind.',
          en: 'Under the German Accessible Information Technology Ordinance (BITV 2.0) and EN 301 549, central knowledge platforms must ensure all guides, help texts, and PDF exports remain operable via keyboard, screen reader, or magnification tools.',
          id: 'Sesuai peraturan BITV 2.0 Jerman dan standar EN 301 549, platform pengetahuan pusat wajib dirancang agar seluruh panduan, teks bantuan, dan ekspor PDF dapat diakses penuh melalui keyboard, screen reader, maupun alat pembesar layar.',
        },
      },
      {
        id: 'b101-3',
        type: 'callout',
        variant: 'info',
        title: {
          de: 'KERN UX Kontrast-Vorgabe (Pflichtkriterium)',
          en: 'KERN UX Contrast Requirement (Mandatory Criterion)',
          id: 'Ketentuan Kontras KERN UX (Kriteria Wajib)',
        },
        text: {
          de: 'Fließtext benötigt mindestens ein Kontrastverhältnis von 4,5:1 zum Hintergrund (Empfehlung: >= 7,0:1 für lange Handbücher). Bedienelemente und Fokusrahmen erfordern mindestens 3,0:1.',
          en: 'Body copy requires at least a 4.5:1 contrast ratio against its background (recommended >= 7.0:1 for manuals). Interactive controls and focus rings require at least 3.0:1.',
          id: 'Teks isi memerlukan rasio kontras minimal 4,5:1 terhadap latar belakang (disarankan >= 7,0:1 untuk buku panduan panjang). Tombol kontrol dan garis fokus memerlukan minimal 3,0:1.',
        },
      },
      {
        id: 'b101-4',
        type: 'table',
        caption: {
          de: 'Prüfmatrix: Technische Anforderungen nach Prüfschritt',
          en: 'Audit Matrix: Technical Requirements by Checkpoint',
          id: 'Matriks Audit: Persyaratan Teknis per Titik Pemeriksaan',
        },
        headers: [
          { de: 'Prüfbereich', en: 'Audit Area', id: 'Area Audit' },
          { de: 'WCAG / BITV Kriterium', en: 'WCAG / BITV Criterion', id: 'Kriteria WCAG / BITV' },
          { de: 'Mindestzielwert', en: 'Minimum Target', id: 'Target Minimal' },
        ],
        rows: [
          [
            { de: 'Textkontrast', en: 'Text Contrast', id: 'Kontras Teks' },
            { de: '1.4.3 Kontrast (Minimum)', en: '1.4.3 Contrast (Minimum)', id: '1.4.3 Kontras (Minimal)' },
            { de: '>= 4,5:1 (AA) / >= 7:1 (AAA)', en: '>= 4.5:1 (AA) / >= 7:1 (AAA)', id: '>= 4,5:1 (AA) / >= 7:1 (AAA)' },
          ],
          [
            { de: 'Fokus-Reihenfolge', en: 'Focus Order', id: 'Urutan Fokus Keyboard' },
            { de: '2.4.3 Fokus-Reihenfolge', en: '2.4.3 Focus Order', id: '2.4.3 Urutan Fokus' },
            { de: 'Sichtbarer :focus-visible Rahmen (2px)', en: 'Visible :focus-visible ring (2px)', id: 'Ring :focus-visible jelas (2px)' },
          ],
          [
            { de: 'Sprungmarken & Landmarks', en: 'Skip Links & Landmarks', id: 'Tautan Lompat & Landmark' },
            { de: '2.4.1 Blöcke umgehen', en: '2.4.1 Bypass Blocks', id: '2.4.1 Lewati Blok' },
            { de: 'Skip-Link + header/nav/main/footer', en: 'Skip-link + header/nav/main/footer', id: 'Skip-link + header/nav/main/footer' },
          ],
        ],
      },
      {
        id: 'b101-5',
        type: 'steps',
        title: {
          de: 'Prüfablauf vor jedem Release (CI-Pipeline)',
          en: 'Pre-Release Verification Steps (CI Pipeline)',
          id: 'Langkah Verifikasi Sebelum Rilis (Pipeline CI)',
        },
        items: [
          {
            de: 'Semantische HTML5-Struktur ohne übersprungene H1-H3 Ebenen validieren.',
            en: 'Validate semantic HTML5 heading order without skipped H1-H3 levels.',
            id: 'Validasi struktur heading HTML5 semantik tanpa melompati level H1-H3.',
          },
          {
            de: 'Automatisierte @axe-core/playwright Prüfung über Desktop-, Tablet- und Mobil-Viewports ausführen (0 Verstöße).',
            en: 'Execute automated @axe-core/playwright checks across desktop, tablet, and mobile viewports (0 violations).',
            id: 'Jalankan audit otomatis @axe-core/playwright di layar desktop, tablet, dan ponsel (0 pelanggaran).',
          },
          {
            de: 'Komplette Tastatur-Bedienung (Tab, Shift+Tab, Enter, Escape, Strg+K) manuell gegenprüfen.',
            en: 'Verify full keyboard operability (Tab, Shift+Tab, Enter, Escape, Ctrl+K).',
            id: 'Uji pengoperasian penuh lewat keyboard (Tab, Shift+Tab, Enter, Escape, Ctrl+K).',
          },
        ],
      },
    ],
  },
  {
    id: 'art-102',
    code: 'WK-102',
    slug: 'pdf-ua-architektur-matterhorn',
    category: 'richtlinie',
    audience: 'entwicklung',
    version: '1.9.2',
    updatedAt: '2026-12-11T14:15:00Z',
    pdfUaCompliant: true,
    readingMinutes: 8,
    tags: ['PDF/UA', 'ISO 14289-1', 'Matterhorn', 'StructTreeRoot'],
    title: {
      de: 'Automatisierte PDF/UA-Generierung & Matterhorn-Protokoll',
      en: 'Automated PDF/UA Generation & Matterhorn Protocol',
      id: 'Pembuatan PDF/UA Otomatis & Protokol Matterhorn',
    },
    summary: {
      de: 'Technische Spezifikation zur serverseitigen Erzeugung getaggter, screenreader-tauglicher PDF/UA-1 Dokumente direkt aus strukturierten Headless-CMS-Daten.',
      en: 'Technical specification for server-side compilation of tagged, screen-reader-ready PDF/UA-1 documents directly from structured headless CMS payloads.',
      id: 'Spesifikasi teknis untuk menyusun dokumen PDF/UA-1 bertag yang ramah screen reader langsung di server dari data JSON Headless CMS.',
    },
    blocks: [
      {
        id: 'b102-1',
        type: 'heading',
        level: 2,
        text: {
          de: '1. Warum Browser-Print (Ctrl+P) für Behörden nicht ausreicht',
          en: '1. Why Browser Print (Ctrl+P) Fails Enterprise & Public Requirements',
          id: '1. Mengapa Cetak Browser (Ctrl+P) Tidak Memenuhi Standar Resmi Jerman',
        },
      },
      {
        id: 'b102-2',
        type: 'paragraph',
        text: {
          de: 'Herkömmliche Client-Side-Druckausgaben erzeugen häufig ungetaggte Layout-Grafiken ohne verlässliche Lesereihenfolge, fehlendes /Lang-Attribut im PDF-Catalog und unvollständige XMP-Metadaten. Ein professioneller PDF/UA-Workflow generiert binäre Strukturbäume direkt serverseitig.',
          en: 'Standard browser print outputs often produce untagged visual streams lacking reading order, missing /Lang catalog tags, and absent XMP declarations. An enterprise PDF/UA workflow builds binary structure trees server-side.',
          id: 'Cetakan browser biasa sering kali menghasilkan PDF tanpa tag struktur pembacaan, tanpa atribut bahasa /Lang pada Catalog, dan tanpa metadata XMP. Alur kerja profesional membangun pohon struktur PDF langsung di server.',
        },
      },
      {
        id: 'b102-3',
        type: 'callout',
        variant: 'success',
        title: {
          de: 'Live-Architektur in WissensKern DE',
          en: 'Live Architecture in WissensKern DE',
          id: 'Arsitektur Nyata di WissensKern DE',
        },
        text: {
          de: 'Der Endpunkt POST /api/export/pdf schreibt MarkInfo (/Marked true), StructTreeRoot, ParentTree, Catalog /Lang sowie einen vollständigen Adobe XMP Stream (pdfuaid:part=1) direkt in das binäre PDF-Dokument.',
          en: 'The endpoint POST /api/export/pdf writes MarkInfo (/Marked true), StructTreeRoot, ParentTree, Catalog /Lang, and a valid Adobe XMP Stream (pdfuaid:part=1) directly into the binary PDF.',
          id: 'Endpoint POST /api/export/pdf menuliskan MarkInfo (/Marked true), StructTreeRoot, ParentTree, Catalog /Lang, serta stream XMP Adobe (pdfuaid:part=1) secara langsung ke dalam file biner PDF.',
        },
      },
      {
        id: 'b102-4',
        type: 'table',
        caption: {
          de: 'Mapping: CMS-Inhaltsblock zu PDF/UA Struktur-Tag',
          en: 'Mapping: CMS Content Block to PDF/UA Structure Tag',
          id: 'Pemetaan: Blok Konten CMS ke Tag Struktur PDF/UA',
        },
        headers: [
          { de: 'CMS Block-Typ', en: 'CMS Block Type', id: 'Tipe Blok CMS' },
          { de: 'PDF StructElem (/S)', en: 'PDF StructElem (/S)', id: 'Tag PDF (/S)' },
          { de: 'Matterhorn-Prüfpunkt', en: 'Matterhorn Checkpoint', id: 'Poin Matterhorn' },
        ],
        rows: [
          [
            { de: 'Artikel-Titel', en: 'Article Title', id: 'Judul Artikel' },
            { de: '/H1', en: '/H1', id: '/H1' },
            { de: '14-001 (Logische Hierarchie)', en: '14-001 (Logical Heading)', id: '14-001 (Urutan Heading)' },
          ],
          [
            { de: 'Schrittliste (Steps)', en: 'Step List', id: 'Daftar Langkah' },
            { de: '/L -> /LI -> /Lbl + /LBody', en: '/L -> /LI -> /Lbl + /LBody', id: '/L -> /LI -> /Lbl + /LBody' },
            { de: '16-001 (Listenstruktur)', en: '16-001 (List Structure)', id: '16-001 (Struktur Daftar)' },
          ],
          [
            { de: 'Datentabelle', en: 'Data Table', id: 'Tabel Data' },
            { de: '/Table -> /TR -> /TH, /TD', en: '/Table -> /TR -> /TH, /TD', id: '/Table -> /TR -> /TH, /TD' },
            { de: '15-001 (Tabellenköpfe)', en: '15-001 (Table Headers)', id: '15-001 (Header Tabel)' },
          ],
        ],
      },
    ],
  },
  {
    id: 'art-103',
    code: 'WK-103',
    slug: 'kern-ux-inhaltsstruktur',
    category: 'leitfaden',
    audience: 'redaktion',
    version: '1.6.0',
    updatedAt: '2026-12-09T11:00:00Z',
    pdfUaCompliant: true,
    readingMinutes: 5,
    tags: ['KERN UX', 'Headless CMS', 'Redaktion', 'Leitfaden'],
    title: {
      de: 'Strukturierte Inhalte nach KERN UX & Headless-CMS-Modell',
      en: 'Structured Authoring Following KERN UX & Headless CMS Modeling',
      id: 'Penulisan Konten Terstruktur Standar KERN UX & Headless CMS',
    },
    summary: {
      de: 'Wie Redakteure Hilfetexte, Checklisten und Hinweisboxen medienneutral im JSON-Schema erfassen, damit Web-Ansicht und PDF-Ausgabe stets synchron bleiben.',
      en: 'How editorial teams author help texts, checklists, and callout boxes in a channel-agnostic JSON schema so web views and PDF outputs stay synchronized.',
      id: 'Cara tim redaksi menyusun teks bantuan, daftar periksa, dan kotak catatan dalam skema JSON netral agar tampilan web dan hasil ekspor PDF selalu sinkron.',
    },
    blocks: [
      {
        id: 'b103-1',
        type: 'heading',
        level: 2,
        text: {
          de: '1. Single-Source-Publishing: Ein Datenmodell, zwei Kanäle',
          en: '1. Single-Source Publishing: One Data Model, Two Channels',
          id: '1. Single-Source Publishing: Satu Model Data, Dua Kanal Output',
        },
      },
      {
        id: 'b103-2',
        type: 'paragraph',
        text: {
          de: 'Anstatt formatierten HTML-Fließtext ungeprüft abzuspeichern, trennt WissensKern DE Inhalt strikt von Darstellung. Jeder Block wird über Zod-Schemas validiert und deterministisch sowohl als React-Komponente als auch als PDF/UA-Tag gerendert.',
          en: 'Instead of storing raw unstructured HTML blobs, WissensKern DE strictly separates content from presentation. Every block is validated via Zod schemas and rendered deterministically to both React UI and PDF/UA tags.',
          id: 'Alih-alih menyimpan HTML acak, WissensKern DE memisahkan isi konten dari tampilan secara ketat. Setiap blok divalidasi oleh skema Zod agar dapat dirender seragam menjadi komponen React maupun tag PDF/UA.',
        },
      },
      {
        id: 'b103-3',
        type: 'callout',
        variant: 'warning',
        title: {
          de: 'Hinweis für Redakteure bei Tabellen',
          en: 'Editorial Warning for Data Tables',
          id: 'Peringatan Redaksi untuk Tabel Data',
        },
        text: {
          de: 'Verwenden Sie Datentabellen niemals zur reinen Layout-Positionierung. Spaltenüberschriften müssen kurz und eindeutig formuliert sein, damit Screenreader jede Zelle präzise ansagen können.',
          en: 'Never use tables solely for visual page layout. Column headers must remain concise and descriptive so screen readers announce every cell accurately.',
          id: 'Jangan pernah menggunakan tabel hanya untuk mengatur posisi tata letak visual. Judul kolom harus singkat dan jelas agar screen reader membacakan tiap sel secara tepat.',
        },
      },
    ],
  },
  {
    id: 'art-104',
    code: 'WK-104',
    slug: 'rest-api-etag-caching-sdd',
    category: 'hilfetext',
    audience: 'entwicklung',
    version: '2.1.0',
    updatedAt: '2026-12-12T08:45:00Z',
    pdfUaCompliant: true,
    readingMinutes: 5,
    tags: ['REST API', 'ETag', 'Caching', 'SDD', 'OpenAPI'],
    title: {
      de: 'REST/JSON APIs, HTTP ETag Caching & Specification-Driven Development',
      en: 'REST/JSON APIs, HTTP ETag Caching & Specification-Driven Development',
      id: 'REST/JSON API, Caching HTTP ETag & Specification-Driven Development',
    },
    summary: {
      de: 'Hilfetext zur Anbindung der Plattform-APIs über Zod-Verträge, konditionale Anfragen mit If-None-Match (304) sowie SDD-Testautomatisierung.',
      en: 'Developer help guide for integrating platform APIs using Zod contracts, conditional If-None-Match (304) caching, and SDD test automation.',
      id: 'Panduan developer untuk integrasi REST API dengan kontrak Zod, permintaan bersyarat If-None-Match (304), dan pengujian otomatis SDD.',
    },
    blocks: [
      {
        id: 'b104-1',
        type: 'heading',
        level: 2,
        text: {
          de: '1. HTTP Caching mit SHA-256 ETag',
          en: '1. HTTP Caching via SHA-256 ETag',
          id: '1. Caching HTTP Menggunakan SHA-256 ETag',
        },
      },
      {
        id: 'b104-2',
        type: 'paragraph',
        text: {
          de: 'Jeder Abruf auf /api/articles oder /api/articles/[slug] berechnet einen deterministischen SHA-256 ETag aus der Nutzlast und liefert Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300. Sendet der Client If-None-Match mit demselben ETag, antwortet der Server ressourcenschonend mit HTTP 304 Not Modified.',
          en: 'Every GET request to /api/articles or /api/articles/[slug] computes a deterministic SHA-256 ETag over the payload with Cache-Control stale-while-revalidate headers, returning 304 Not Modified when If-None-Match matches.',
          id: 'Setiap request GET ke /api/articles atau /api/articles/[slug] menghitung ETag SHA-256 deterministik dengan header Cache-Control SWR, dan membalas HTTP 304 Not Modified jika header If-None-Match cocok.',
        },
      },
      {
        id: 'b104-3',
        type: 'steps',
        title: {
          de: 'Specification-Driven Development (SDD) Workflow',
          en: 'Specification-Driven Development (SDD) Workflow',
          id: 'Alur Kerja Specification-Driven Development (SDD)',
        },
        items: [
          {
            de: 'Anforderungen & Zod-Verträge vorab in der PRD-Spezifikation fixieren.',
            en: 'Lock functional requirements and Zod contracts inside the SDD PRD upfront.',
            id: 'Tetapkan kebutuhan bisnis dan kontrak tipe data Zod di dalam dokumen PRD sejak awal.',
          },
          {
            de: 'Agentic-AI-gestützte Modul-Generierung strikt gegen TypeScript Strict & OpenAPI 3.1 verifizieren.',
            en: 'Verify AI-assisted module generation strictly against TypeScript Strict and OpenAPI 3.1.',
            id: 'Verifikasi pembuatan kode berbantuan AI secara ketat terhadap TypeScript Strict dan OpenAPI 3.1.',
          },
          {
            de: 'Unit-Tests (Vitest) + Accessibility-E2E (Playwright + Axe) im Container-CI automatisiert ausführen.',
            en: 'Run Vitest unit tests plus Playwright + Axe accessibility suites inside containerized CI.',
            id: 'Jalankan Vitest unit test dan Playwright + Axe secara otomatis di dalam pipeline CI/Docker.',
          },
        ],
      },
    ],
  },
  {
    id: 'art-105',
    code: 'WK-105',
    slug: 'haeufige-fragen-pruefverfahren',
    category: 'faq',
    audience: 'pruefstelle',
    version: '1.3.0',
    updatedAt: '2026-12-12T10:20:00Z',
    pdfUaCompliant: true,
    readingMinutes: 4,
    tags: ['FAQ', 'PAC-Check', 'Prüfstelle', 'Support'],
    title: {
      de: 'FAQ: Prüfverfahren, PAC-Validator & Redaktions-Freigaben',
      en: 'FAQ: Audit Procedures, PAC Validator & Editorial Approvals',
      id: 'FAQ: Prosedur Audit, Validator PAC & Persetujuan Redaksi',
    },
    summary: {
      de: 'Antworten auf die wichtigsten Fragen rund um die PDF/UA-Prüfung, Screenreader-Verhalten und Barrierefreiheits-Meldungen.',
      en: 'Answers to common questions covering PDF/UA validation, screen reader behavior, and accessibility feedback workflows.',
      id: 'Jawaban atas pertanyaan umum seputar validasi PDF/UA, pembacaan screen reader, dan pelaporan kendala aksesibilitas.',
    },
    blocks: [
      {
        id: 'b105-1',
        type: 'faq',
        items: [
          {
            id: 'faq-1',
            question: {
              de: 'Wie prüfe ich, ob das heruntergeladene PDF wirklich PDF/UA-Tags enthält?',
              en: 'How can I verify that the downloaded PDF genuinely contains PDF/UA tags?',
              id: 'Bagaimana cara membuktikan PDF yang diunduh benar-benar memiliki tag PDF/UA?',
            },
            answer: {
              de: 'Öffnen Sie den integrierten Tag-Tree-Inspector direkt beim Export oder prüfen Sie die heruntergeladene Datei mit dem kostenlosen PDF Accessibility Checker (PAC). Im PDF-Catalog finden Sie /MarkInfo << /Marked true >>, /Lang, /StructTreeRoot sowie den XMP-Eintrag pdfuaid:part=1.',
              en: 'Open the built-in Tag Tree Inspector inside the Export Drawer or validate the downloaded binary using the free PDF Accessibility Checker (PAC). Inside the PDF Catalog you will find /MarkInfo << /Marked true >>, /Lang, /StructTreeRoot, and XMP pdfuaid:part=1.',
              id: 'Buka Tag Tree Inspector bawaan pada modal ekspor atau uji file unduhan di aplikasi PDF Accessibility Checker (PAC). Pada PDF Catalog terdapat /MarkInfo << /Marked true >>, /Lang, /StructTreeRoot, serta metadata XMP pdfuaid:part=1.',
            },
          },
          {
            id: 'faq-2',
            question: {
              de: 'Bleiben nachträgliche Änderungen aus der Live-Redaktion im PDF sichtbar?',
              en: 'Are edits made in the Live Editorial Workbench reflected in subsequent PDF exports?',
              id: 'Apakah perubahan teks di Editor Langsung langsung masuk ke file PDF saat diekspor?',
            },
            answer: {
              de: 'Ja. Alle Web-Ansichten und der PDF/UA-Generator lesen aus derselben strukturierten Datenquelle (/api/articles). Nach einer Speicherung wird automatisch ein neuer ETag generiert und der nächste PDF-Export enthält exakt die aktualisierten Absätze.',
              en: 'Yes. Both web views and the PDF/UA compiler read from the exact same structured source (/api/articles). Saving immediately rotates the ETag and the next PDF build compiles your updated content.',
              id: 'Ya. Baik tampilan web maupun mesin PDF/UA membaca sumber data terstruktur yang sama (/api/articles). Setelah disimpan, ETag diperbarui dan hasil PDF berikutnya otomatis memakai isi terbaru.',
            },
          },
          {
            id: 'faq-3',
            question: {
              de: 'Wo können Nutzende gefundene Barrieren melden?',
              en: 'Where can users report discovered accessibility barriers?',
              id: 'Di mana pengguna bisa melaporkan kendala aksesibilitas yang ditemukan?',
            },
            answer: {
              de: 'Über die gesetzlich vorgeschriebene Seite /barrierefreiheit steht ein barrierefreies Meldeformular bereit, das Meldungen strukturiert an die Prüfstelle (divo732@gmail.com) erfasst.',
              en: 'Via the dedicated /barrierefreiheit accessibility statement page, an accessible reporting form captures barrier tickets for the audit team (divo732@gmail.com).',
              id: 'Melalui halaman khusus /barrierefreiheit tersedia formulir laporan resmi ramah disabilitas yang meneruskan tiket ke tim audit (divo732@gmail.com).',
            },
          },
        ],
      },
    ],
  },
];

export const SEED_ACCESSIBILITY_REPORTS: AccessibilityReportRecord[] = [
  {
    id: 'acc-901',
    pageUrl: '/design-system',
    category: 'kontrast',
    severity: 'niedrig',
    description: 'Prüfung des sekundären Tabellenrahmens im Dark-Mode unter Windows High-Contrast.',
    reporterEmail: 'divo732@gmail.com',
    createdAt: '2026-12-10T10:12:00Z',
    status: 'eingegangen',
  },
];
