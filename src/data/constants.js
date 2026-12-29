export const CATEGORIES = ['Jajan & Kopi', 'Operasional', 'Transport', 'Tagihan'];

export const INCOME_CATEGORIES = ['Gaji', 'Bonus', 'Freelance', 'Lainnya'];

export const ALL_CATEGORIES = [...CATEGORIES, ...INCOME_CATEGORIES];

export const FILTER_CATEGORIES = ['Semua', ...ALL_CATEGORIES];

export const CATEGORY_ICONS = {
  'Jajan & Kopi': 'local_cafe',
  Operasional: 'laptop_mac',
  Transport: 'two_wheeler',
  Tagihan: 'bolt',
  Gaji: 'payments',
  Bonus: 'card_giftcard',
  Freelance: 'work',
  Lainnya: 'savings',
};

export const isIncomeTx = (tx) => tx?.type === 'pemasukan';

export const DEFAULT_MONTHLY_BUDGET = 4500000;

export const DEFAULT_CATEGORY_BUDGETS = {
  'Jajan & Kopi': 1200000,
  Operasional: 1500000,
  Transport: 800000,
  Tagihan: 1000000,
};

export const STORAGE_KEYS = {
  transactions: 'sakurapi_transactions_v2',
  monthlyBudget: 'sakurapi_monthly_budget_v2',
  categoryBudgets: 'sakurapi_category_budgets_v2',
};

const DAY_NAMES_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];
const MONTH_NAMES_LONG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const toDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const parseDateKey = (dateKey) => {
  const [y, m, d] = String(dateKey || '').split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};

export const getCurrentMonthLabel = (date = new Date()) => {
  return `${MONTH_NAMES_LONG[date.getMonth()]} ${date.getFullYear()}`;
};

export const getCurrentMonthKey = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export const getDateGroupLabel = (dateKey) => {
  const today = new Date();
  const todayKey = toDateKey(today);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  const dateObj = parseDateKey(dateKey);
  const dayNum = dateObj.getDate();
  const monthShort = MONTH_NAMES_SHORT[dateObj.getMonth()];
  const dayShort = DAY_NAMES_SHORT[dateObj.getDay()];

  if (dateKey === todayKey) return `Hari ini, ${dayNum} ${monthShort}`;
  if (dateKey === yesterdayKey) return `Kemarin, ${dayNum} ${monthShort}`;
  return `${dayShort}, ${dayNum} ${monthShort} ${dateObj.getFullYear()}`;
};

export const getLast7DaysMeta = () => {
  const today = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = toDateKey(d);
    const day = DAY_NAMES_SHORT[d.getDay()];
    const shortDate = `${day}, ${d.getDate()} ${MONTH_NAMES_SHORT[d.getMonth()]}`;
    days.push({
      key,
      day,
      full: i === 0 ? `Hari ini (${shortDate})` : shortDate,
      isToday: i === 0,
    });
  }
  return days;
};

export const getCurrentTimeHHMM = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

export const formatIDR = (num) => {
  return 'Rp' + Math.round(num).toLocaleString('id-ID');
};

export const formatNumberInput = (val) => {
  const digits = String(val).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
};
