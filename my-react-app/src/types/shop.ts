// Mạnh-code, Quyen-code, Bach-code
export type { Role, User } from './user'; // Mạnh-code

// Quyen-code: bắt đầu
export interface Category {
  _id: string;
  name: string;
  icon: string;
}

export type ShopStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Shop {
  _id: string;
  name: string;
  description: string;
  logo: string;
  phone: string;
  status: ShopStatus;
  reason: string;
  owner?: string | { _id: string; name: string; email?: string };
  productCount?: number;
  createdAt: string;
}

export interface ShopRef {
  _id: string;
  name: string;
  logo?: string;
  status?: ShopStatus;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: Category | string;
  shop: ShopRef | string;
  active: boolean;
  hidden: boolean;
  hiddenReason: string;
  sold: number;
  ratingAvg: number;
  ratingCount: number;
}
// Quyen-code: kết thúc

// Bach-code: bắt đầu
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { _id: string; name: string };
}
// Bach-code: kết thúc

// Mạnh-code: bắt đầu
export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  qty: number;
}

export interface Order {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  shop: string | { _id: string; name: string };
  groupId: string;
  items: OrderItem[];
  shippingAddress: { fullName: string; phone: string; address: string };
  paymentMethod: 'cod' | 'bank';
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}
// Mạnh-code: kết thúc

// Bach-code: bắt đầu
export interface Stats {
  users?: number;
  shops?: number;
  shopsByStatus?: Partial<Record<ShopStatus, number>>;
  products: number;
  orders: number;
  revenue: number;
  ordersByStatus: Partial<Record<OrderStatus, number>>;
  topProducts: { _id: string; name: string; qty: number }[];
  topShops?: { _id: string; name: string; revenue: number; orders: number }[];
  daily: { _id: string; revenue: number; orders: number }[];
}
// Bach-code: kết thúc
