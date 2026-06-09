export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function scoreColor(score: number): string {
  if (score >= 80) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (score >= 60) return 'bg-amber-100 text-amber-800 border-amber-300';
  if (score >= 40) return 'bg-orange-100 text-orange-800 border-orange-300';
  return 'bg-red-100 text-red-800 border-red-300';
}

export function saturationLabel(score: number): string {
  if (score <= 2) return 'Wide open';
  if (score <= 4) return 'Low saturation';
  if (score <= 6) return 'Moderate';
  if (score <= 8) return 'High saturation';
  return 'Saturated';
}

export function saturationColor(score: number): string {
  if (score <= 2) return 'bg-emerald-500';
  if (score <= 4) return 'bg-lime-500';
  if (score <= 6) return 'bg-yellow-500';
  if (score <= 8) return 'bg-orange-500';
  return 'bg-red-500';
}
