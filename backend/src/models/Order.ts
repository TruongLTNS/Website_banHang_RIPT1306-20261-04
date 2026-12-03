// Mạnh-code
import { Schema, model, type Types } from 'mongoose';

export const ORDER_STATUSES = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  image: string;
  price: number;
  qty: number;
}

export interface IOrder {
  user: Types.ObjectId;
  shop: Types.ObjectId;
  groupId: Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: { fullName: string; phone: string; address: string };
  paymentMethod: 'cod' | 'bank';
  totalPrice: number;
  status: OrderStatus;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, default: '' },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    groupId: { type: Schema.Types.ObjectId, required: true, index: true },
    items: { type: [orderItemSchema], validate: [(v: unknown[]) => v.length > 0, 'Đơn hàng trống'] },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    paymentMethod: { type: String, enum: ['cod', 'bank'], default: 'cod' },
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: [...ORDER_STATUSES], default: 'pending' },
  },
  { timestamps: true }
);

export default model<IOrder>('Order', orderSchema);
