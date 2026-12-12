import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { PlatformProvider } from '@/components/PlatformContext';
import { PlatformShell } from '@/components/layout/PlatformShell';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WissensKern DE · Zentrale Wissensplattform, Design System & Tagged PDF/UA-Generator',
  description:
    'Barrierefreie zentrale Wissensplattform gemäß BITV 2.0 / WCAG 2.1 AA mit Headless-REST-API, HTTP-ETag-Caching und serverseitiger PDF/UA-1 Generierung.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" data-theme="light" data-contrast="standard" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <PlatformProvider>
          <PlatformShell>{children}</PlatformShell>
        </PlatformProvider>
      </body>
    </html>
  );
}
