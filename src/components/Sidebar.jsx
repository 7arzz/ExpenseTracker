import React from 'react';
import Icon from './Icon.jsx';

const NAV_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan', icon: 'home' },
  { id: 'analitik', label: 'Analitik', icon: 'bar_chart' },
  { id: 'anggaran', label: 'Anggaran', icon: 'pie_chart' },
];

export default function Sidebar({ activeTab, onSelectTab, onOpenAdd, monthLabel }) {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-xl flex-col justify-between gap-section sticky top-0 h-screen">
      <div className="flex flex-col gap-section">
        {/* Brand Mark */}
        <div className="flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Icon name="account_balance_wallet" size={22} filled />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-md text-light-on-surface">SakuRapi</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {monthLabel}
            </span>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={onOpenAdd}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <Icon name="add" size={18} />
          <span className="font-label text-label-lg">Catat transaksi</span>
        </button>

        {/* Sidebar Navigation */}
        <nav aria-label="Navigasi utama" className="flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-gutter-md px-gutter-md py-gutter-md rounded-md transition-colors duration-state-change ${
                  isActive
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <Icon name={item.icon} size={20} filled={isActive} />
                <span className="font-label text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Workspace Hint */}
      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
        <span className="font-label text-label-lg text-light-on-surface">Mode Kas Harian</span>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Pisahkan biaya operasional &amp; jajan harian dengan rapi.
        </span>
      </div>
    </aside>
  );
}
