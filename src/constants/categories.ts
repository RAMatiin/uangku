import type { TransactionType } from '@/types';

export const CATEGORY_COLORS = [
  '#F97316',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#EAB308',
  '#14B8A6',
  '#EF4444',
  '#6366F1',
  '#84CC16',
  '#64748B',
  '#06B6D4',
  '#F59E0B',
];

export const CATEGORY_ICONS = [
  'restaurant-outline',
  'cafe-outline',
  'car-outline',
  'bus-outline',
  'bag-handle-outline',
  'cart-outline',
  'receipt-outline',
  'home-outline',
  'game-controller-outline',
  'film-outline',
  'medkit-outline',
  'fitness-outline',
  'school-outline',
  'book-outline',
  'phone-portrait-outline',
  'wifi-outline',
  'shirt-outline',
  'airplane-outline',
  'paw-outline',
  'gift-outline',
  'cash-outline',
  'card-outline',
  'trending-up-outline',
  'briefcase-outline',
  'heart-outline',
  'construct-outline',
  'ellipsis-horizontal-outline',
  'add-circle-outline',
];

export interface DefaultCategory {
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: 'Makan & Minum', icon: 'restaurant-outline', color: '#F97316', type: 'expense' },
  { name: 'Transportasi', icon: 'car-outline', color: '#3B82F6', type: 'expense' },
  { name: 'Belanja', icon: 'bag-handle-outline', color: '#EC4899', type: 'expense' },
  { name: 'Tagihan', icon: 'receipt-outline', color: '#8B5CF6', type: 'expense' },
  { name: 'Hiburan', icon: 'game-controller-outline', color: '#F59E0B', type: 'expense' },
  { name: 'Kesehatan', icon: 'medkit-outline', color: '#EF4444', type: 'expense' },
  { name: 'Pendidikan', icon: 'school-outline', color: '#06B6D4', type: 'expense' },
  { name: 'Lainnya', icon: 'ellipsis-horizontal-outline', color: '#64748B', type: 'expense' },
  { name: 'Gaji', icon: 'cash-outline', color: '#0E9F6E', type: 'income' },
  { name: 'Bonus', icon: 'gift-outline', color: '#84CC16', type: 'income' },
  { name: 'Investasi', icon: 'trending-up-outline', color: '#14B8A6', type: 'income' },
  { name: 'Lainnya', icon: 'add-circle-outline', color: '#64748B', type: 'income' },
];

export function fallbackCategoryColor(type: TransactionType) {
  return type === 'income' ? '#0E9F6E' : '#F97316';
}
