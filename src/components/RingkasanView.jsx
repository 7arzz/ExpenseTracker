import React, { useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import WeeklyBarChart from './WeeklyBarChart.jsx';
import {
  CATEGORIES,
  CATEGORY_ICONS,
  INCOME_CATEGORIES,
  formatIDR,
  getDateGroupLabel,
  isIncomeTx,
} from '../data/constants.js';

export default function RingkasanView({
  transactions,
  monthTransactions,
  weeklyData,
  selectedDayIndex,
  onSelectDayIndex,
  activeCategory,
  onSelectCategory,
  searchQuery,
  monthlyBudget,
  monthlySpent,
  monthlyIncome,
  isFollowingIncome,
  lastAddedId,
  deletingId,
  onEditTx,
  onOpenAdd,
}) {
  const [activeType, setActiveType] = useState('semua');

  const todayTotal = weeklyData[weeklyData.length - 1]?.amount || 0;
  const remainingBudget = Math.max(0, monthlyBudget - monthlySpent);
  const rawBudgetPct =
    monthlyBudget > 0 ? Math.round((monthlySpent / monthlyBudget) * 100) : monthlySpent > 0 ? 100 : 0;
  const budgetPct = Math.min(100, rawBudgetPct);
  const isOverBudget = monthlyBudget > 0 ? monthlySpent > monthlyBudget : monthlySpent > 0;
  const monthBalance = monthlyIncome - monthlySpent;

  const chipCategories = useMemo(() => {
    if (activeType === 'pengeluaran') return ['Semua', ...CATEGORIES];
    if (activeType === 'pemasukan') return ['Semua', ...INCOME_CATEGORIES];
    return ['Semua', ...CATEGORIES, ...INCOME_CATEGORIES];
  }, [activeType]);

  const topCategory = useMemo(() => {
    const expenseSource = (monthTransactions.length > 0 ? monthTransactions : transactions).filter(
      (tx) => !isIncomeTx(tx)
    );
    if (expenseSource.length === 0) return null;
    const totals = {};
    let grand = 0;
    expenseSource.forEach((tx) => {
      totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
      grand += tx.amount;
    });
    let bestCat = '';
    let bestAmount = 0;
    Object.entries(totals).forEach(([cat, amt]) => {
      if (amt > bestAmount) {
        bestAmount = amt;
        bestCat = cat;
      }
    });
    const pct = grand > 0 ? Math.round((bestAmount / grand) * 100) : 0;
    return { name: bestCat, pct, icon: CATEGORY_ICONS[bestCat] || 'local_cafe' };
  }, [monthTransactions, transactions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => {
        const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
        if (dateCmp !== 0) return dateCmp;
        return (b.id || 0) - (a.id || 0);
      })
      .filter((tx) => {
        const income = isIncomeTx(tx);
        if (activeType === 'pemasukan' && !income) return false;
        if (activeType === 'pengeluaran' && income) return false;

        const matchCat = activeCategory === 'Semua' || tx.category === activeCategory;
        const matchSearch =
          !q ||
          tx.title.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });
  }, [transactions, activeType, activeCategory, searchQuery]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((tx) => {
      const label = getDateGroupLabel(tx.date);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(tx);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const handleSelectType = (nextType) => {
    setActiveType(nextType);
    onSelectCategory('Semua');
  };

  return (
    <div className="flex flex-col gap-section">
      {/* Top Row: Hero Summary + 7-Day Trend Chart */}
      <section
        aria-label="Ringkasan dan tren mingguan"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch"
      >
        {/* Hero Card */}
        <article className="lg:col-span-5 h-full w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md lg:gap-gutter-lg">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Pengeluaran hari ini
              </span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {formatIDR(todayTotal)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full shrink-0 ${
                isOverBudget
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              <Icon name={isOverBudget ? 'warning' : 'verified'} size={16} />
              <span className="font-label text-label-sm">
                {isOverBudget ? 'Lewat batas' : 'Terkendali'}
              </span>
            </span>
          </header>

          {/* Compact Income / Balance Summary */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-light-surface-container-low rounded-md px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Pemasukan bulan ini
              </span>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                +{formatIDR(monthlyIncome)}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Selisih bersih
              </span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  monthBalance < 0 ? 'text-light-error' : 'text-light-on-surface'
                }`}
              >
                {monthBalance < 0 ? `-${formatIDR(Math.abs(monthBalance))}` : formatIDR(monthBalance)}
              </span>
            </div>
          </div>

          {/* Budget progress */}
          <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {isFollowingIncome ? 'Sisa saldo bulan ini' : 'Sisa anggaran bulan ini'}
              </span>
              <span
                className={`font-mono text-mono-sm tabular-nums ${
                  isOverBudget ? 'text-light-error' : 'text-light-secondary'
                }`}
              >
                {monthlyBudget > 0
                  ? `${formatIDR(remainingBudget)} / ${formatIDR(monthlyBudget)}`
                  : 'Belum ada pemasukan'}
              </span>
            </div>
            <div className="w-full h-2 lg:h-2.5 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-surface-enter ${
                  isOverBudget ? 'bg-light-error' : 'bg-light-secondary'
                }`}
                style={{
                  width: `${budgetPct}%`,
                  minWidth: monthlySpent > 0 ? '6px' : '0px',
                }}
              />
            </div>
          </div>

          {/* Top spending leak callout */}
          <div className="pt-gutter-sm lg:pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
            {topCategory ? (
              <>
                <div className="flex items-center gap-gutter-sm">
                  <Icon name={topCategory.icon} size={18} className="text-light-primary" />
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Pos teratas:{' '}
                    <strong className="text-light-on-surface font-semibold">
                      {topCategory.name}
                    </strong>
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {topCategory.pct}%
                </span>
              </>
            ) : (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Belum ada pengeluaran tercatat bulan ini
              </span>
            )}
          </div>
        </article>

        {/* 7-Day Bar Chart Card */}
        <div className="lg:col-span-7">
          <WeeklyBarChart
            data={weeklyData}
            selectedIndex={selectedDayIndex}
            onSelectIndex={onSelectDayIndex}
          />
        </div>
      </section>

      {/* Bottom Row: Transaction History & Filter Chips */}
      <section aria-label="Daftar transaksi" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-baseline gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Riwayat transaksi
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {filtered.length} catatan
              </span>
            </div>

            {/* Type Filter Segmented Control */}
            <div
              role="group"
              aria-label="Filter tipe transaksi"
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant"
            >
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'pengeluaran', label: 'Pengeluaran' },
                { id: 'pemasukan', label: 'Pemasukan' },
              ].map((item) => {
                const isActive = activeType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectType(item.id)}
                    className={`px-gutter-md py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                      isActive
                        ? item.id === 'pemasukan'
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto lg:flex-wrap no-scrollbar pb-gutter-xs lg:pb-0"
            role="group"
            aria-label="Filter kategori"
          >
            {chipCategories.map((cat) => {
              const isActive = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectCategory(cat)}
                  className={`shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full transition-colors duration-state-change ease-state-change ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-lg whitespace-nowrap">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Transaction List */}
        {grouped.length > 0 ? (
          <div className="flex flex-col gap-gutter-lg">
            {grouped.map(([dateLabel, items]) => (
              <div key={dateLabel} className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm text-light-on-surface-variant">
                  {dateLabel}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
                  {items.map((tx) => {
                    const income = isIncomeTx(tx);
                    const isNew = tx.id === lastAddedId;
                    const isDeleting = tx.id === deletingId;
                    const animClass = isDeleting
                      ? 'animate-tx-exit'
                      : isNew
                        ? income
                          ? 'animate-tx-enter-income'
                          : 'animate-tx-enter-expense'
                        : '';
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => onEditTx(tx)}
                        className={`w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${animClass}`}
                      >
                        <div className="flex items-center gap-gutter-md min-w-0">
                          <div
                            className={`w-10 h-10 shrink-0 rounded-md flex items-center justify-center ${
                              income
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'bg-light-surface-container-low text-light-primary'
                            }`}
                          >
                            <Icon name={CATEGORY_ICONS[tx.category] || 'receipt'} size={20} />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <p className="font-title text-title-md text-light-on-surface truncate">
                              {tx.title}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                              {tx.category} · {tx.time}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-mono-md tabular-nums shrink-0 ${
                            income ? 'text-light-secondary' : 'text-light-on-surface'
                          }`}
                        >
                          {income ? '+' : '-'}
                          {formatIDR(tx.amount)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <Icon name="receipt_long" size={32} className="text-light-on-surface-variant" />
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-title text-title-md text-light-on-surface">
                Belum ada transaksi tercatat
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Data disimpan otomatis di browser (localStorage) — mulai catat pemasukan atau pengeluaran pertamamu.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <Icon name="add" size={18} />
              <span className="font-label text-label-lg">Catat transaksi</span>
            </button>
          </div>
        ) : (
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
            <Icon name="search_off" size={28} className="text-light-on-surface-variant" />
            <p className="font-title text-title-md text-light-on-surface">Tidak ada hasil</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Tidak ada catatan yang cocok dengan filter atau pencarian ini.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
