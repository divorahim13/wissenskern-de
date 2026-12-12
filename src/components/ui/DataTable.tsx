import React from 'react';

export interface DataTableProps {
  caption: string;
  headers: string[];
  rows: string[][];
}

export function DataTable({ caption, headers, rows }: DataTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      className="border border-[var(--theme-border)] rounded-[2px] overflow-x-auto bg-[var(--theme-bg)]"
    >
      <table className="w-full text-left border-collapse text-sm">
        <caption className="px-4 py-2.5 text-left text-xs font-mono-code uppercase tracking-wider text-[var(--theme-muted)] bg-[var(--theme-surface)] border-b border-[var(--theme-border)]">
          {caption}
        </caption>
        <thead>
          <tr className="bg-[var(--theme-elevation-50)] border-b border-[var(--theme-border)]">
            {headers.map((header, idx) => (
              <th
                key={`${header}-${idx}`}
                scope="col"
                className="px-4 py-2.5 text-xs font-semibold text-[var(--theme-text)] border-r last:border-r-0 border-[var(--theme-border)]"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--theme-border)]">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-[var(--theme-surface)] transition-colors">
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="px-4 py-2.5 text-sm text-[var(--theme-text)] border-r last:border-r-0 border-[var(--theme-border)] align-top"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
