import React, { useMemo } from 'react';
import Icon from './Icon.jsx';
import { CATEGORIES, CATEGORY_ICONS, formatIDR, isIncomeTx } from '../data/constants.js';

export default function AnalitikView({ transactions, weeklyData }) {
  const { totalExpense, totalIncome, netBalance, expenseCount, categoryRows, avgDaily } =
    useMemo(() => {
      let exp = 0;
      let inc = 0;
      let expCount = 0;
      const byCat = {};
      CATEGORIES.forEach((c) => {
        byCat[c] = { count: 0, amount: 0 };
      });

      transactions.forEach((tx) => {
        if (isIncomeTx(tx)) {
          inc += tx.amount;
        } else {
          exp += tx.amount;
          expCount += 1;
          if (!byCat[tx.category]) byCat[tx.category] = { count: 0, amount: 0 };
          byCat[tx.category].count += 1;
          byCat[tx.category].amount += tx.amount;
        }
      });

      const rows = Object.entries(byCat)
        .map(([name, info]) => ({
          name,
          icon: CATEGORY_ICONS[name] || 'receipt',
          count: info.count,
          amount: info.amount,
          pct: exp > 0 ? Math.round((info.amount / exp) * 100) : 0,
        }))
        .sort((a, b) => b.amount - a.amount);

      const weekTotal = weeklyData.reduce((acc, d) => acc + d.amount, 0);
      const avg = weeklyData.length > 0 ? weekTotal / weeklyData.length : 0;

      return {
        totalExpense: exp,
        totalIncome: inc,
        netBalance: inc - exp,
        expenseCount: expCount,
        categoryRows: rows,
        avgDaily: avg,
      };
    }, [transactions, weeklyData]);

  return (
    <div className="flex flex-col gap-section">
      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Total pemasukan
          </span>
          <p className="font-headline text-headline-lg text-light-secondary tabular-nums">
            +{formatIDR(totalIncome)}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Saldo bersih:{' '}
            {netBalance < 0 ? `-${formatIDR(Math.abs(netBalance))}` : formatIDR(netBalance)}
          </span>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Total pengeluaran
          </span>
          <p className="font-headline text-headline-lg text-light-primary tabular-nums">
            {formatIDR(totalExpense)}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            {expenseCount} transaksi keluar
          </span>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Rata-rata 7 hari
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatIDR(avgDaily)}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            pengeluaran / hari
          </span>
        </article>
      </section>

      {/* Category Breakdown */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Distribusi pengeluaran
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Per kategori
          </span>
        </div>

        <div className="flex flex-col gap-gutter-lg">
          {categoryRows.map((row) => (
            <div key={row.name} className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <div className="w-8 h-8 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                    <Icon name={row.icon} size={18} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {row.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {row.count} transaksi
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatIDR(row.amount)}
                  </p>
                  <p className="font-mono text-mono-sm text-light-primary tabular-nums">{row.pct}%</p>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-light-primary rounded-full transition-all duration-surface-enter"
                  style={{ width: `${row.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
