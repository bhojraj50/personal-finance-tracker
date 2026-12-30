// Quotes a value for CSV. A leading = + - @ would run as a formula in Excel, so it gets an apostrophe.
export function csvCell(value) {
  let text = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
export const csvRow = (values) => `${values.map(csvCell).join(',')}\r\n`;
