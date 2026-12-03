import type { TransactionType } from '@/types';

export function toNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatNumber(value: number | string): string {
  const number = Math.round(toNumber(value));
  const sign = number < 0 ? '−' : '';
  return `${sign}${Math.abs(number).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatIDR(value: number | string): string {
  const number = Math.round(toNumber(value));
  const sign = number < 0 ? '−' : '';
  return `${sign}Rp${Math.abs(number).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatSignedIDR(value: number | string, type: TransactionType): string {
  const prefix = type === 'income' ? '+' : '−';
  return `${prefix}${formatIDR(Math.abs(toNumber(value)))}`;
}

export function formatSignedNumber(value: number): string {
  const prefix = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${prefix}${formatIDR(Math.abs(value))}`;
}

export function formatCompactIDR(value: number): string {
  const number = Math.abs(toNumber(value));
  if (number >= 1_000_000_000) {
    return `Rp${trimDecimal(number / 1_000_000_000)} M`;
  }
  if (number >= 1_000_000) {
    return `Rp${trimDecimal(number / 1_000_000)} jt`;
  }
  if (number >= 1_000) {
    return `Rp${trimDecimal(number / 1_000)} rb`;
  }
  return formatIDR(number);
}

function trimDecimal(value: number): string {
  return value.toFixed(1).replace('.', ',').replace(/,0$/, '');
}

export function parseAmountInput(text: string): number {
  const digits = text.replace(/\D/g, '').slice(0, 12);
  return digits ? Number(digits) : 0;
}

export function formatAmountInput(value: number): string {
  return value > 0 ? formatNumber(value) : '';
}

export function getInitials(name?: string | null, email?: string | null): string {
  const source = (name?.trim() || email?.split('@')[0] || 'U').replace(/\s+/g, ' ');
  const parts = source.split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getFirstName(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.split('@')[0] || 'Kamu';
  return source.split(' ')[0];
}

export function percentage(value: number, total: number): number {
  if (!total) return 0;
  return Math.max(0, Math.min(100, (value / total) * 100));
}

export function progressColor(ratio: number): string {
  if (ratio >= 1) return '#E5484D';
  if (ratio >= 0.8) return '#F5A524';
  return '#0E9F6E';
}
