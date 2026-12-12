# WissensKern DE · Zentrale Wissensplattform, Design System & Tagged PDF/UA-Generator

Barrierefreie zentrale Wissensplattform gemäß **BITV 2.0 / WCAG 2.1 AA** mit **Headless-REST/JSON-APIs**, **HTTP ETag-Caching**, **Design System (`/design-system`)**, **Erklärung zur Barrierefreiheit (`/barrierefreiheit`)** sowie serverseitiger **Tagged PDF/UA-1 Generierung (`ISO 14289-1`)** inklusive **StructTreeRoot-Inspektor**.

## Architektur & Kernfunktionen
- **3-Pane Payload-Sharp Wissensbasis (`/`):** Filterbare *Leitfäden, Hilfetexte, FAQ und Richtlinien* (`DE | EN | ID`), globale `Strg+K` Command Palette, Live-Redaktion (*Headless JSON Authoring*) sowie HTTP ETag-Cache-Inspektor.
- **PDF/UA-1 Studio (`/pdf-studio` & `POST /api/export/pdf`):** Kompilierung binärer PDF-Dokumente mit `pdf-lib` + benutzerdefiniertem `StructTreeRoot`-, `ParentTree`-, `/MarkInfo << /Marked true >>`-, `/Lang`- und XMP `pdfuaid:part=1`-Builder.
- **Design System (`/design-system`):** Wiederverwendbare UI-Komponenten (`[data-theme="light|dark"]`, Kontrast+ Modus) und Live-WCAG-Kontrastrechner.
- **REST & OpenAPI (`/api-workbench`):** Live-Explorer für `/api/articles`, `/api/articles/[slug]` (`304 Not Modified`), `/api/search`, `/api/export/pdf`, `/api/openapi`.
- **Qualitätssicherung & Container:** Automatisierte Unit-Tests (**Vitest**), End-to-End + **WCAG 2.1 AA Audit (`@axe-core/playwright`)**, **GitHub Actions CI** sowie **Docker (`Dockerfile` + `docker-compose.yml`)**.

## Lokale Ausführung & Tests
```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```
