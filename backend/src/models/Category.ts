// Quyen-code
import { Schema, model } from 'mongoose';

const categorySchema = new Schema(
  {
    name: { type: String, required: [true, 'Vui lòng nhập tên danh mục'], unique: true, trim: true },
    icon: { type: String, default: '🛍️' },
  },
  { timestamps: true }
);

export default model('Category', categorySchema);
