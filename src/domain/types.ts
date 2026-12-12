export type Locale = 'de' | 'en' | 'id';
export type ThemeMode = 'light' | 'dark';
export type ArticleCategory = 'leitfaden' | 'hilfetext' | 'faq' | 'richtlinie';
export type AudienceRole = 'redaktion' | 'entwicklung' | 'pruefstelle' | 'alle';

export type LocalizedText = Record<Locale, string>;

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export type ContentBlock =
  | {
      id: string;
      type: 'heading';
      level: 2 | 3;
      text: LocalizedText;
    }
  | {
      id: string;
      type: 'paragraph';
      text: LocalizedText;
    }
  | {
      id: string;
      type: 'callout';
      variant: 'info' | 'warning' | 'success';
      title: LocalizedText;
      text: LocalizedText;
    }
  | {
      id: string;
      type: 'steps';
      title: LocalizedText;
      items: LocalizedText[];
    }
  | {
      id: string;
      type: 'table';
      caption: LocalizedText;
      headers: LocalizedText[];
      rows: LocalizedText[][];
    }
  | {
      id: string;
      type: 'faq';
      items: FaqItem[];
    };

export interface KnowledgeArticle {
  id: string;
  code: string;
  slug: string;
  category: ArticleCategory;
  audience: AudienceRole;
  version: string;
  updatedAt: string;
  pdfUaCompliant: boolean;
  readingMinutes: number;
  tags: string[];
  title: LocalizedText;
  summary: LocalizedText;
  blocks: ContentBlock[];
}

export type PdfExportScope = 'single' | 'bundle';

export interface PdfTagNode {
  id: string;
  role: 'Document' | 'Part' | 'H1' | 'H2' | 'H3' | 'P' | 'L' | 'LI' | 'Lbl' | 'LBody' | 'Table' | 'TR' | 'TH' | 'TD' | 'Note' | 'Figure';
  summary: string;
  pageNumber: number;
  mcid?: number;
  altText?: string;
  children?: PdfTagNode[];
}

export interface MatterhornCheck {
  code: string;
  name: string;
  status: 'PASS' | 'FAIL';
  detail: string;
}

export interface PdfUaBuildReport {
  title: string;
  lang: string;
  pdfUaPart: number;
  marked: boolean;
  displayDocTitle: boolean;
  pageCount: number;
  byteLength: number;
  checksumSha256: string;
  generatedAt: string;
  structTree: PdfTagNode;
  matterhornChecks: MatterhornCheck[];
}

export interface AccessibilityReportRecord {
  id: string;
  pageUrl: string;
  category: 'kontrast' | 'tastatur' | 'screenreader' | 'pdf_ua' | 'sonstiges';
  severity: 'niedrig' | 'mittel' | 'hoch';
  description: string;
  reporterEmail: string;
  createdAt: string;
  status: 'eingegangen' | 'in_pruefung';
}
