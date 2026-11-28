import { Schema, model, Types } from 'mongoose';

export interface AnalysisTypeDoc {
  _id: Types.ObjectId;
  code: string;
  name: string;
  unit: string;
  referenceMin: number;
  referenceMax: number;
  decimals: number;
  fastingHours: number;
  durationMinutes: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const analysisTypeSchema = new Schema<AnalysisTypeDoc>(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    unit: { type: String, required: true },
    referenceMin: { type: Number, required: true },
    referenceMax: { type: Number, required: true },
    decimals: { type: Number, default: 2 },
    fastingHours: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 10 },
    description: { type: String, default: '' },
  },
  { timestamps: true },
);

export const AnalysisType = model<AnalysisTypeDoc>('AnalysisType', analysisTypeSchema);
