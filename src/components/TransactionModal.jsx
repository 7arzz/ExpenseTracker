import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import CustomSelect from './CustomSelect.jsx';
import {
  CATEGORIES,
  CATEGORY_ICONS,
  INCOME_CATEGORIES,
  formatNumberInput,
  isIncomeTx,
  toDateKey,
} from '../data/constants.js';

const HOLD_DURATION_MS = 1500;

function HoldToDeleteButton({ onDelete }) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(null);
  const startTimeRef = useRef(null);
  const triggeredRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startTimeRef.current = null;
    setHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = (now) => {
    if (!startTimeRef.current) startTimeRef.current = now;
    const elapsed = now - startTimeRef.current;
    const next = Math.min(1, elapsed / HOLD_DURATION_MS);
    setProgress(next);

    if (next >= 1) {
      if (!triggeredRef.current) {
        triggeredRef.current = true;
        stopHold();
        onDelete();
      }
      return;
    }

    rafRef.current = requestAnimationFrame(tick);
  };

  const startHold = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    triggeredRef.current = false;
    setHolding(true);
    setProgress(0);
    startTimeRef.current = null;
    rafRef.current = requestAnimationFrame(tick);
  };

  const isHalfFilled = progress > 0.45;

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      aria-label="Tahan tombol selama 1,5 detik untuk menghapus catatan ini"
      className="relative overflow-hidden select-none touch-none w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-light-surface-container-low text-light-error border border-light-outline-variant hover:border-light-error transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
    >
      {/* Animated fill progress bar */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-light-error pointer-events-none"
        style={{ width: `${progress * 100}%` }}
      />
      <span
        className={`relative z-10 inline-flex items-center gap-gutter-xs transition-colors duration-100 ${
          isHalfFilled ? 'text-light-on-error' : 'text-light-error'
        }`}
      >
        <Icon name="delete" size={18} />
        <span className="font-label text-label-lg">
          {holding ? 'Terus tahan untuk hapus...' : 'Tahan untuk hapus'}
        </span>
      </span>
    </button>
  );
}

export default function TransactionModal({
  isOpen,
  editingTx,
  onClose,
  onSave,
  onDelete,
}) {
  const [type, setType] = useState('pengeluaran');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(() => toDateKey());
  const amountInputRef = useRef(null);

  const isIncome = type === 'pemasukan';
  const availableCategories = isIncome ? INCOME_CATEGORIES : CATEGORIES;
  const accent = isIncome ? 'secondary' : 'primary';

  useEffect(() => {
    if (!isOpen) return;
    if (editingTx) {
      const nextType = isIncomeTx(editingTx) ? 'pemasukan' : 'pengeluaran';
      setType(nextType);
      setAmount(formatNumberInput(editingTx.amount));
      setTitle(editingTx.title);
      setCategory(editingTx.category);
      setDate(editingTx.date || toDateKey());
    } else {
      setType('pengeluaran');
      setAmount('');
      setTitle('');
      setCategory(CATEGORIES[0]);
      setDate(toDateKey());
    }
    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [isOpen, editingTx]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const list = nextType === 'pemasukan' ? INCOME_CATEGORIES : CATEGORIES;
    if (!list.includes(category)) {
      setCategory(list[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseInt(String(amount).replace(/\D/g, ''), 10);
    const trimmedTitle = title.trim();
    if (!numericAmount || numericAmount <= 0 || !trimmedTitle || !date) return;

    onSave({
      type,
      amount: numericAmount,
      title: trimmedTitle,
      category,
      date,
    });
  };

  const modalHeading = editingTx
    ? isIncome
      ? 'Edit pemasukan'
      : 'Edit pengeluaran'
    : isIncome
      ? 'Catat pemasukan'
      : 'Catat pengeluaran';

  return (
    <div
      className="animate-backdrop fixed inset-0 z-40 bg-light-on-surface/40 flex items-end lg:items-center justify-center lg:p-gutter-lg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        className="animate-modal w-full max-w-[440px] lg:max-w-md bg-light-surface-container-lowest rounded-t-xl lg:rounded-lg border-t lg:border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-lg max-h-[92vh] overflow-y-auto"
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 id="tx-modal-title" className="font-headline text-headline-md text-light-on-surface">
            {modalHeading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <Icon name="close" size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {/* Segmented Type Toggle */}
          <div
            role="group"
            aria-label="Tipe transaksi"
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              type="button"
              aria-pressed={!isIncome}
              onClick={() => handleTypeChange('pengeluaran')}
              className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm rounded-full font-label text-label-lg transition-colors duration-state-change ${
                !isIncome
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Icon name="arrow_downward" size={16} />
              <span>Pengeluaran</span>
            </button>
            <button
              type="button"
              aria-pressed={isIncome}
              onClick={() => handleTypeChange('pemasukan')}
              className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm rounded-full font-label text-label-lg transition-colors duration-state-change ${
                isIncome
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Icon name="arrow_upward" size={16} />
              <span>Pemasukan</span>
            </button>
          </div>

          <label className="w-full flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">Nominal (Rp)</span>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="absolute left-gutter-md font-mono text-mono-md text-light-on-surface-variant"
              >
                Rp
              </span>
              <input
                ref={amountInputRef}
                type="tel"
                inputMode="numeric"
                required
                value={amount}
                onChange={(e) => setAmount(formatNumberInput(e.target.value))}
                placeholder={isIncome ? '500.000' : '25.000'}
                className="w-full pl-10 pr-gutter-md py-gutter-md rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </div>
          </label>

          <label className="w-full flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">Keterangan</span>
            <input
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isIncome
                  ? 'Contoh: Gaji bulanan, Proyek klien'
                  : 'Contoh: Kopi susu, Paket data'
              }
              className="w-full px-gutter-md py-gutter-md rounded-md bg-light-surface border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Tanggal</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-gutter-md py-gutter-md rounded-md bg-light-surface border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>

            <CustomSelect
              label="Kategori"
              value={category}
              options={availableCategories}
              icons={CATEGORY_ICONS}
              onChange={setCategory}
              accent={accent}
            />
          </div>

          <div className="flex flex-col gap-gutter-sm mt-gutter-sm">
            <button
              type="submit"
              className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 ${
                isIncome
                  ? 'bg-light-secondary text-light-on-secondary hover:opacity-90 focus-visible:ring-light-secondary'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:ring-light-primary'
              }`}
            >
              <span className="font-label text-label-lg">
                {editingTx
                  ? 'Simpan perubahan'
                  : isIncome
                    ? 'Simpan pemasukan'
                    : 'Simpan pengeluaran'}
              </span>
            </button>

            {editingTx && (
              <HoldToDeleteButton onDelete={() => onDelete(editingTx.id)} />
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
