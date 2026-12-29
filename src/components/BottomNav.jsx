import React from 'react';
import Icon from './Icon.jsx';

export default function BottomNav({ activeTab, onSelectTab, onOpenAdd }) {
  const navBtnClass = (id) =>
    `flex-1 flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs transition-colors duration-state-change ${
      activeTab === id
        ? 'text-light-primary'
        : 'text-light-on-surface-variant hover:text-light-on-surface'
    }`;

  return (
    <nav
      aria-label="Navigasi utama"
      className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-md py-gutter-sm"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => onSelectTab('ringkasan')}
          aria-current={activeTab === 'ringkasan' ? 'page' : undefined}
          className={navBtnClass('ringkasan')}
        >
          <Icon name="home" size={22} filled={activeTab === 'ringkasan'} />
          <span className="font-label text-label-sm">Ringkasan</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('analitik')}
          aria-current={activeTab === 'analitik' ? 'page' : undefined}
          className={navBtnClass('analitik')}
        >
          <Icon name="bar_chart" size={22} filled={activeTab === 'analitik'} />
          <span className="font-label text-label-sm">Analitik</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('anggaran')}
          aria-current={activeTab === 'anggaran' ? 'page' : undefined}
          className={navBtnClass('anggaran')}
        >
          <Icon name="pie_chart" size={22} filled={activeTab === 'anggaran'} />
          <span className="font-label text-label-sm">Anggaran</span>
        </button>

        <button
          type="button"
          onClick={onOpenAdd}
          aria-label="Catat transaksi baru"
          className="w-12 h-12 shrink-0 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-md flex items-center justify-center transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
        >
          <Icon name="add" size={24} />
        </button>
      </div>
    </nav>
  );
}
