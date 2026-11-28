import { Schema, model, Types } from 'mongoose';
import type { LabStatus } from '../types';

export interface LabDoc {
  _id: Types.ObjectId;
  name: string;
  city: string;
  address: string;
  openingHours: string;
  analyzerModel: string;
  status: LabStatus;
  tags: string[];
  homeSampling: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const labSchema = new Schema<LabDoc>(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    openingHours: { type: String, default: '7h – 18h' },
    analyzerModel: { type: String, default: '' },
    status: { type: String, enum: ['on', 'slow', 'off'], default: 'on' },
    tags: { type: [String], default: [] },
    homeSampling: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Lab = model<LabDoc>('Lab', labSchema);
