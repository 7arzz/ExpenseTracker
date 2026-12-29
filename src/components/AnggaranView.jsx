import React, { useState } from 'react';
import Icon from './Icon.jsx';
import {
  CATEGORIES,
  CATEGORY_ICONS,
  formatIDR,
  formatNumberInput,
} from '../data/constants.js';

export default function AnggaranView({
  transactionsCount,
  monthTransactions,
  monthLabel,
  monthlyBudget,
  monthlyIncome,
  isFollowingIncome,
  monthlySpent,
  categoryBudgets,
  onUpdateMonthlyBudget,
  onFollowIncomeBudget,
  onUpdateCategoryBudget,
  onExportExcel,
}) {
  const [editingMonthly, setEditingMonthly] = useState(false);
  const [monthlyDraft, setMonthlyDraft] = useState(formatNumberInput(monthlyBudget));
  const [statusMessage, setStatusMessage] = useState('');

  const remaining = Math.max(0, monthlyBudget - monthlySpent);
  const pct =
    monthlyBudget > 0
      ? Math.min(100, Math.round((monthlySpent / monthlyBudget) * 100))
      : monthlySpent > 0
        ? 100
        : 0;
  const over = monthlyBudget > 0 ? monthlySpent > monthlyBudget : monthlySpent > 0;

  const saveMonthly = (e) => {
    e.preventDefault();
    const num = parseInt(String(monthlyDraft).replace(/\D/g, ''), 10);
    if (num > 0) {
      onUpdateMonthlyBudget(num);
    }
    setEditingMonthly(false);
  };

  const handleExportClick = () => {
    if (transactionsCount === 0) {
      setStatusMessage('Belum ada transaksi untuk diekspor.');
      setTimeout(() => setStatusMessage(''), 3500);
      return;
    }
    onExportExcel();
    setStatusMessage('Laporan Excel (.xlsx) berhasil diunduh.');
    setTimeout(() => setStatusMessage(''), 3500);
  };

  return (
    <div className="flex flex-col gap-section">
      {/* Monthly Budget Hero */}
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {isFollowingIncome
                ? `Anggaran bulanan ${monthLabel} (mengikuti pemasukan)`
                : `Anggaran bulanan ${monthLabel} (batas manual)`}
            </span>
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {formatIDR(monthlyBudget)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {!isFollowingIncome && (
              <button
                type="button"
                onClick={() => {
                  onFollowIncomeBudget();
                  setEditingMonthly(false);
                }}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container hover:opacity-90 transition-colors duration-state-change"
              >
                <Icon name="sync" size={16} />
                <span className="font-label text-label-sm">
                  Ikuti pemasukan ({formatIDR(monthlyIncome)})
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMonthlyDraft(formatNumberInput(monthlyBudget));
                setEditingMonthly((v) => !v);
              }}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
            >
              <Icon name="edit" size={16} />
              <span className="font-label text-label-sm">Ubah</span>
            </button>
          </div>
        </div>

        {editingMonthly && (
          <form onSubmit={saveMonthly} className="flex items-center gap-gutter-sm">
            <div className="relative flex-1 flex items-center">
              <span className="absolute left-gutter-md font-mono text-mono-md text-light-on-surface-variant">
                Rp
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={monthlyDraft}
                onChange={(e) => setMonthlyDraft(formatNumberInput(e.target.value))}
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Simpan
            </button>
          </form>
        )}

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Terpakai {pct}% ({formatIDR(monthlySpent)})
            </span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                over ? 'text-light-error' : 'text-light-secondary'
              }`}
            >
              Sisa {formatIDR(remaining)}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-surface-enter ${
                over ? 'bg-light-error' : 'bg-light-secondary'
              }`}
              style={{ width: `${pct}%`, minWidth: monthlySpent > 0 ? '6px' : '0px' }}
            />
          </div>
        </div>
      </article>

      {/* Per-category budgets */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Batas per kategori ({monthLabel})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {CATEGORIES.map((cat) => {
            const spent = monthTransactions
              .filter((tx) => tx.category === cat)
              .reduce((acc, tx) => acc + tx.amount, 0);
            const limit = categoryBudgets[cat] || 0;
            const catPct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const isOver = limit > 0 && spent > limit;

            return (
              <article
                key={cat}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <div className="w-9 h-9 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center">
                      <Icon name={CATEGORY_ICONS[cat] || 'receipt'} size={18} />
                    </div>
                    <span className="font-title text-title-md text-light-on-surface">{cat}</span>
                  </div>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      isOver ? 'text-light-error' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {catPct}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ${
                      isOver ? 'bg-light-error' : 'bg-light-secondary'
                    }`}
                    style={{ width: `${catPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {formatIDR(spent)}
                  </span>
                  <div className="flex items-center gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">/</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      aria-label={`Batas anggaran ${cat}`}
                      value={formatNumberInput(limit)}
                      onChange={(e) => {
                        const val = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0;
                        onUpdateCategoryBudget(cat, val);
                      }}
                      className="w-28 text-right px-gutter-xs py-1 rounded-sm bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-primary outline-none"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Export to Excel */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Ekspor ke Excel
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Unduh seluruh catatan pemasukan dan pengeluaran dalam format file Excel (.xlsx).
          </p>
          {statusMessage && (
            <p className="font-label text-label-sm text-light-secondary">{statusMessage}</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportClick}
          className="shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-secondary text-light-on-secondary hover:opacity-90 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
        >
          <Icon name="table_view" size={18} />
          <span className="font-label text-label-lg">Ekspor Excel</span>
        </button>
      </section>
    </div>
  );
}
