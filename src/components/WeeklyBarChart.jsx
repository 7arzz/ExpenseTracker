import React from 'react';
import { formatIDR } from '../data/constants.js';

export default function WeeklyBarChart({ data, selectedIndex, onSelectIndex }) {
  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const selected = data[selectedIndex] || data[data.length - 1];

  return (
    <article className="h-full w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex flex-col">
          <h2 className="font-title text-title-md lg:font-headline lg:text-headline-md text-light-on-surface">
            Tren 7 hari terakhir
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">{selected.full}</p>
        </div>
        <span className="font-mono text-mono-md text-light-primary tabular-nums">
          {formatIDR(selected.amount)}
        </span>
      </header>

      <div className="grid grid-cols-7 gap-gutter-sm lg:gap-gutter-md items-end pt-gutter-sm h-32 lg:h-40">
        {data.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          const heightPct = item.amount > 0 ? Math.max(18, Math.round((item.amount / maxAmount) * 100)) : 8;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`${item.full}: ${formatIDR(item.amount)}`}
              className="flex flex-col items-center justify-end gap-gutter-xs h-full group focus-visible:outline-none"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[26px] lg:max-w-[36px] rounded-sm transition-all duration-surface-enter ease-surface-enter ${
                    isSelected
                      ? 'bg-light-primary'
                      : 'bg-light-surface-container-high group-hover:bg-light-primary-container'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span
                className={`font-label text-label-sm ${
                  isSelected ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
                }`}
              >
                {item.day}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
