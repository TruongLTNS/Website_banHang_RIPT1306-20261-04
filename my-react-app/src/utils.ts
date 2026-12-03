// Mạnh-code
import type { Category, OrderStatus, Product } from './types/shop';

export const money = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + '₫';

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

export const categoryName = (p: Product) => (typeof p.category === 'object' ? (p.category as Category).name : '');
export const categoryId = (p: Product) => (typeof p.category === 'object' ? (p.category as Category)._id : p.category);
