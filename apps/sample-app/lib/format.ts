const number = new Intl.NumberFormat('en-US');
const percent = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
// Dates are whole UTC days, so format them in UTC to avoid shifting by a day.
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const formatNumber = (n: number) => number.format(n);
export const formatPercent = (n: number) => percent.format(n);
export const formatMoney = (n: number) => money.format(n);
export const formatDate = (iso: string) => date.format(new Date(iso));
