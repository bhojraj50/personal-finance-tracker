const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', trailingZeroDisplay: 'stripIfInteger' });
const compact = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const shortMonth = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' });
const fullMonth = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });

export const formatMoney = (amount) => currency.format(amount);
export const formatCompact = (amount) => compact.format(amount);

// Built from its parts, because new Date('2026-05-01') would be read as UTC and could show the day before.
const toDate = (text) => {
  const [y, m, d = 1] = text.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const formatDate = (text) => day.format(toDate(text));
export const formatMonth = (text) => shortMonth.format(toDate(text));
export const formatFullMonth = (text) => fullMonth.format(toDate(text));

export const toDateText = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export const today = () => toDateText(new Date());
export const thisMonth = () => today().slice(0, 7);
export const shiftMonth = (month, by) => {
  const [y, m] = month.split('-').map(Number);
  return toDateText(new Date(y, m - 1 + by, 1)).slice(0, 7);
};
