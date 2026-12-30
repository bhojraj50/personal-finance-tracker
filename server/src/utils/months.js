const nextMonth = (month) => {
  const [year, number] = month.split('-').map(Number);
  return number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, '0')}`;
};

// Adds the months in between that have no transactions, so the chart does not skip them.
export function fillMonths(months) {
  if (!months.length) return [];
  const sorted = [...months].sort();
  const all = [];
  for (let month = sorted[0]; month <= sorted.at(-1); month = nextMonth(month)) all.push(month);
  return all;
}
