import { Schema, model, Types } from 'mongoose';

export type ProductStatus = 'draft' | 'published';

export interface ProductDoc {
  _id: Types.ObjectId;
  name: string;
  sku: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  stockAlertThreshold: number;
  description: string;
  labIds: Types.ObjectId[];
  images: string[];
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDoc>(
  {
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    brand: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    stockAlertThreshold: { type: Number, default: 10, min: 0 },
    description: { type: String, default: '' },
    labIds: { type: [Schema.Types.ObjectId], ref: 'Lab', default: [] },
    images: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true },
);

export const Product = model<ProductDoc>('Product', productSchema);
