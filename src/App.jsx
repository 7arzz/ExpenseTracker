import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import Sidebar from './components/Sidebar.jsx';
import BottomNav from './components/BottomNav.jsx';
import Icon from './components/Icon.jsx';
import RingkasanView from './components/RingkasanView.jsx';
import AnalitikView from './components/AnalitikView.jsx';
import AnggaranView from './components/AnggaranView.jsx';
import TransactionModal from './components/TransactionModal.jsx';
import {
  DEFAULT_CATEGORY_BUDGETS,
  DEFAULT_MONTHLY_BUDGET,
  STORAGE_KEYS,
  getCurrentMonthKey,
  getCurrentMonthLabel,
  getCurrentTimeHHMM,
  getLast7DaysMeta,
  isIncomeTx,
  toDateKey,
} from './data/constants.js';

const TAB_TITLES = {
  ringkasan: 'Ringkasan Harian',
  analitik: 'Analitik',
  anggaran: 'Anggaran',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [transactions, setTransactions] = useState(() => {
    const saved = loadJSON(STORAGE_KEYS.transactions, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [customMonthlyBudget, setCustomMonthlyBudget] = useState(() =>
    loadJSON(STORAGE_KEYS.monthlyBudget, null)
  );
  const [categoryBudgets, setCategoryBudgets] = useState(() =>
    loadJSON(STORAGE_KEYS.categoryBudgets, DEFAULT_CATEGORY_BUDGETS)
  );

  const [selectedDayIndex, setSelectedDayIndex] = useState(6);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [lastAddedId, setLastAddedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const mobileSearchRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, tone = 'default') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const monthLabel = useMemo(() => getCurrentMonthLabel(), []);
  const currentMonthKey = useMemo(() => getCurrentMonthKey(), []);
  const last7DaysMeta = useMemo(() => getLast7DaysMeta(), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    } catch {
      // ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.monthlyBudget, JSON.stringify(customMonthlyBudget));
    } catch {
      // ignore
    }
  }, [customMonthlyBudget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categoryBudgets, JSON.stringify(categoryBudgets));
    } catch {
      // ignore
    }
  }, [categoryBudgets]);

  const weeklyData = useMemo(() => {
    const byDate = {};
    transactions.forEach((tx) => {
      if (tx.date && !isIncomeTx(tx)) {
        byDate[tx.date] = (byDate[tx.date] || 0) + tx.amount;
      }
    });
    return last7DaysMeta.map((d) => ({
      ...d,
      amount: byDate[d.key] || 0,
    }));
  }, [transactions, last7DaysMeta]);

  const monthTransactions = useMemo(() => {
    return transactions.filter((tx) => String(tx.date || '').startsWith(currentMonthKey));
  }, [transactions, currentMonthKey]);

  const monthExpenseTransactions = useMemo(() => {
    return monthTransactions.filter((tx) => !isIncomeTx(tx));
  }, [monthTransactions]);

  const monthlySpent = useMemo(() => {
    return monthExpenseTransactions.reduce((acc, tx) => acc + tx.amount, 0);
  }, [monthExpenseTransactions]);

  const monthlyIncome = useMemo(() => {
    return monthTransactions
      .filter((tx) => isIncomeTx(tx))
      .reduce((acc, tx) => acc + tx.amount, 0);
  }, [monthTransactions]);

  const isFollowingIncome = customMonthlyBudget === null || customMonthlyBudget === undefined;
  const monthlyBudget = isFollowingIncome ? monthlyIncome : customMonthlyBudget;

  const openAddModal = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTx(null);
  };

  const handleSaveTx = (payload) => {
    if (editingTx) {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === editingTx.id ? { ...tx, ...payload } : tx))
      );
      showToast('Perubahan disimpan');
    } else {
      const id = Date.now();
      const newTx = {
        id,
        ...payload,
        date: payload.date || toDateKey(),
        time: getCurrentTimeHHMM(),
      };
      setTransactions((prev) => [newTx, ...prev]);
      setLastAddedId(id);
      setTimeout(() => {
        setLastAddedId((cur) => (cur === id ? null : cur));
      }, 1100);
      const idxInWeek = last7DaysMeta.findIndex((d) => d.key === newTx.date);
      if (idxInWeek >= 0) {
        setSelectedDayIndex(idxInWeek);
      }
      showToast(
        payload.type === 'pemasukan'
          ? 'Pemasukan ditambahkan'
          : 'Pengeluaran ditambahkan',
        payload.type === 'pemasukan' ? 'income' : 'expense'
      );
    }
    closeModal();
  };

  const handleDeleteTx = (id) => {
    closeModal();
    setDeletingId(id);
    setTimeout(() => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      setDeletingId((cur) => (cur === id ? null : cur));
      showToast('Transaksi dihapus', 'delete');
    }, 280);
  };

  const handleExportExcel = () => {
    const sorted = [...transactions].sort((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return (b.id || 0) - (a.id || 0);
    });

    let totalIncome = 0;
    let totalExpense = 0;

    const rows = sorted.map((tx) => {
      const income = isIncomeTx(tx);
      if (income) totalIncome += tx.amount;
      else totalExpense += tx.amount;

      return {
        Tanggal: tx.date || '',
        Jam: tx.time || '',
        Tipe: income ? 'Pemasukan' : 'Pengeluaran',
        Kategori: tx.category || '',
        Keterangan: tx.title || '',
        Nominal: income ? tx.amount : -tx.amount,
      };
    });

    rows.push(
      { Tanggal: '', Jam: '', Tipe: '', Kategori: '', Keterangan: '', Nominal: '' },
      {
        Tanggal: 'RINGKASAN',
        Jam: '',
        Tipe: '',
        Kategori: '',
        Keterangan: 'Total Pemasukan',
        Nominal: totalIncome,
      },
      {
        Tanggal: '',
        Jam: '',
        Tipe: '',
        Kategori: '',
        Keterangan: 'Total Pengeluaran',
        Nominal: totalExpense,
      },
      {
        Tanggal: '',
        Jam: '',
        Tipe: '',
        Kategori: '',
        Keterangan: 'Saldo Bersih',
        Nominal: totalIncome - totalExpense,
      }
    );

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 14 },
      { wch: 8 },
      { wch: 14 },
      { wch: 16 },
      { wch: 30 },
      { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi');
    XLSX.writeFile(workbook, `sakurapi-laporan-${toDateKey()}.xlsx`);
  };

  const handleToggleMobileSearch = () => {
    setMobileSearchOpen((open) => {
      const next = !open;
      if (next) {
        setTimeout(() => mobileSearchRef.current?.focus(), 50);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-light-surface-container-low lg:bg-light-surface flex justify-center lg:justify-start">
      {/* Desktop Persistent Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAdd={openAddModal}
        monthLabel={monthLabel}
      />

      {/* Main Column (Mobile app shell 440px max, Desktop full workspace) */}
      <div className="w-full max-w-[440px] lg:max-w-none flex-1 min-w-0 min-h-screen bg-light-surface flex flex-col relative border-x lg:border-x-0 border-light-outline-variant">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl py-gutter-md lg:py-gutter-lg flex items-center justify-between gap-gutter-sm lg:gap-gutter-lg">
          {/* Mobile Brand Mark */}
          <div className="flex lg:hidden items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
              <Icon name="account_balance_wallet" size={20} filled />
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-light-on-surface">SakuRapi</span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {monthLabel}
              </span>
            </div>
          </div>

          {/* Desktop Page Title */}
          <div className="hidden lg:flex flex-col">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          {/* Mobile Search Toggle */}
          <div className="flex lg:hidden items-center gap-gutter-xs">
            <button
              type="button"
              onClick={handleToggleMobileSearch}
              aria-label="Cari transaksi"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Icon name={mobileSearchOpen ? 'close' : 'search'} size={20} />
            </button>
          </div>

          {/* Desktop Search Input */}
          <label className="hidden lg:flex w-full max-w-xs flex-col">
            <span className="sr-only">Cari transaksi</span>
            <div className="relative flex items-center">
              <Icon
                name="search"
                size={18}
                className="text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'ringkasan' && e.target.value.trim()) {
                    setActiveTab('ringkasan');
                  }
                }}
                placeholder="Cari kopi, GoRide, PLN..."
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
              />
            </div>
          </label>
        </header>

        {/* Mobile Collapsible Search Drawer */}
        {mobileSearchOpen && (
          <div className="lg:hidden px-gutter-lg pt-gutter-md">
            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="sr-only">Cari transaksi</span>
              <div className="relative flex items-center">
                <Icon
                  name="search"
                  size={18}
                  className="text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
                />
                <input
                  ref={mobileSearchRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeTab !== 'ringkasan' && e.target.value.trim()) {
                      setActiveTab('ringkasan');
                    }
                  }}
                  placeholder="Cari kopi, GoRide, PLN..."
                  className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
                />
              </div>
            </label>
          </div>
        )}

        {/* Main Scrollable Content */}
        <main className="flex-1 px-gutter-lg lg:px-gutter-xl pt-gutter-lg lg:py-section pb-28 lg:pb-section max-w-5xl w-full mx-auto">
          {activeTab === 'ringkasan' && (
            <RingkasanView
              transactions={transactions}
              monthTransactions={monthTransactions}
              weeklyData={weeklyData}
              selectedDayIndex={selectedDayIndex}
              onSelectDayIndex={setSelectedDayIndex}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              searchQuery={searchQuery}
              monthlyBudget={monthlyBudget}
              monthlySpent={monthlySpent}
              monthlyIncome={monthlyIncome}
              isFollowingIncome={isFollowingIncome}
              lastAddedId={lastAddedId}
              deletingId={deletingId}
              onEditTx={openEditModal}
              onOpenAdd={openAddModal}
            />
          )}

          {activeTab === 'analitik' && (
            <AnalitikView transactions={transactions} weeklyData={weeklyData} />
          )}

          {activeTab === 'anggaran' && (
            <AnggaranView
              transactionsCount={transactions.length}
              monthTransactions={monthExpenseTransactions}
              monthLabel={monthLabel}
              monthlyBudget={monthlyBudget}
              monthlyIncome={monthlyIncome}
              isFollowingIncome={isFollowingIncome}
              monthlySpent={monthlySpent}
              categoryBudgets={categoryBudgets}
              onUpdateMonthlyBudget={(val) => setCustomMonthlyBudget(val)}
              onFollowIncomeBudget={() => setCustomMonthlyBudget(null)}
              onUpdateCategoryBudget={(cat, val) =>
                setCategoryBudgets((prev) => ({ ...prev, [cat]: val }))
              }
              onExportExcel={handleExportExcel}
            />
          )}
        </main>

        {/* Mobile Bottom Tab Bar + Center FAB */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenAdd={openAddModal}
        />
      </div>

      {/* Responsive Add / Edit Expense Modal */}
      <TransactionModal
        isOpen={modalOpen}
        editingTx={editingTx}
        onClose={closeModal}
        onSave={handleSaveTx}
        onDelete={handleDeleteTx}
      />

      {/* Animated Toast Feedback */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-24 lg:bottom-6 left-1/2 z-50 px-gutter-lg py-gutter-sm rounded-full shadow-lg flex items-center gap-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface"
        >
          <Icon
            name={
              toast.tone === 'delete'
                ? 'delete'
                : toast.tone === 'income'
                  ? 'arrow_upward'
                  : toast.tone === 'expense'
                    ? 'check_circle'
                    : 'check'
            }
            size={18}
            className={
              toast.tone === 'delete'
                ? 'text-dark-error'
                : toast.tone === 'income'
                  ? 'text-dark-secondary'
                  : 'text-dark-primary'
            }
          />
          <span className="font-label text-label-lg whitespace-nowrap">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
