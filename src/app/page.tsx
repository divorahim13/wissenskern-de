import React, { Suspense } from 'react';
import { KnowledgePortal } from '@/components/knowledge/KnowledgePortal';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] mx-auto p-6 font-mono-code text-xs text-[var(--theme-muted)]">
          WissensKern DE wird initialisiert…
        </div>
      }
    >
      <KnowledgePortal />
    </Suspense>
  );
}
