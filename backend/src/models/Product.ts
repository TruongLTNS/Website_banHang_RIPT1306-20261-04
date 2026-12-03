// Quyen-code
import { Schema, model, type Types } from 'mongoose';

export interface IProduct {
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: Types.ObjectId;
  shop: Types.ObjectId;
  active: boolean;
  hidden: boolean;
  hiddenReason: string;
  sold: number;
  ratingAvg: number;
  ratingCount: number;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: [true, 'Vui lòng nhập tên sản phẩm'], trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Vui lòng nhập giá'], min: [0, 'Giá không được âm'] },
    stock: { type: Number, required: true, min: [0, 'Tồn kho không được âm'], default: 0 },
    image: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: [true, 'Vui lòng chọn danh mục'] },
    shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    active: { type: Boolean, default: true },
    hidden: { type: Boolean, default: false },
    hiddenReason: { type: String, default: '' },
    sold: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, price: 1 });

export default model<IProduct>('Product', productSchema);
