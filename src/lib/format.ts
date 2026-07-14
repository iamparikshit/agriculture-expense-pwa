export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function todayISO(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function getYear(dateStr: string): number {
  return parseInt(dateStr.slice(0, 4), 10);
}

export function getMonth(dateStr: string): number {
  return parseInt(dateStr.slice(5, 7), 10);
}

export function monthName(monthNum: number): string {
  return new Date(2000, monthNum - 1, 1).toLocaleDateString('en-IN', { month: 'long' });
}

export function monthShort(monthNum: number): string {
  return new Date(2000, monthNum - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
}
