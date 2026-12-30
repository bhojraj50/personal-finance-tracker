// Keep in step with server/src/config/categories.js
export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other income'],
  expense: ['Rent', 'Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Education', 'Other'],
};

// Each category always keeps its own colour, whatever the filter shows.
export const categoryColor = (category) => {
  const index = CATEGORIES.expense.indexOf(category);
  return index >= 0 && index < 8 ? `var(--series-${index + 1})` : 'var(--series-other)';
};
