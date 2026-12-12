'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionEntry {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({ items }: { items: AccordionEntry[] }) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() =>
    items[0] ? { [items[0].id]: true } : {},
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="border border-[var(--theme-border)] rounded-[2px] divide-y divide-[var(--theme-border)] bg-[var(--theme-bg)]">
      {items.map((item) => {
        const isOpen = Boolean(openIds[item.id]);
        const panelId = `faq-panel-${item.id}`;
        const btnId = `faq-btn-${item.id}`;
        return (
          <div key={item.id}>
            <h3 className="m-0 text-sm font-medium">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-semibold text-[var(--theme-text)] hover:bg-[var(--theme-elevation-50)] transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--theme-muted)] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="px-4 pb-4 pt-1 text-sm leading-relaxed text-[var(--theme-muted)] border-t border-[var(--theme-border)] bg-[var(--theme-surface)]"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
