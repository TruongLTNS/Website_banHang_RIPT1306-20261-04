// Quyen-code
import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export const SHOP_STATUSES = ['pending', 'approved', 'rejected', 'suspended'] as const;
export type ShopStatus = (typeof SHOP_STATUSES)[number];

export interface IShop {
  owner: Types.ObjectId;
  name: string;
  description: string;
  logo: string;
  phone: string;
  status: ShopStatus;
  reason: string;
}
export type ShopDoc = HydratedDocument<IShop>;

const shopSchema = new Schema<IShop>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: [true, 'Vui lòng nhập tên cửa hàng'], unique: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    logo: { type: String, trim: true, default: '' },
    phone: { type: String, required: [true, 'Vui lòng nhập số điện thoại'], trim: true },
    status: { type: String, enum: [...SHOP_STATUSES], default: 'pending', index: true },
    reason: { type: String, default: '' },
  },
  { timestamps: true }
);

export default model<IShop>('Shop', shopSchema);
