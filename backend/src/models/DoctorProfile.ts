import { Schema, model, Types } from 'mongoose';
import type { DoctorValidationStatus } from '../types';

export interface DoctorProfileDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  firstName: string;
  lastName: string;
  labId: Types.ObjectId;
  licenceNumber: string;
  justificationFileUrl?: string;
  validationStatus: DoctorValidationStatus;
  validatedBy?: Types.ObjectId;
  validatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const doctorProfileSchema = new Schema<DoctorProfileDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    labId: { type: Schema.Types.ObjectId, ref: 'Lab', required: true },
    licenceNumber: { type: String, required: true },
    justificationFileUrl: { type: String },
    validationStatus: {
      type: String,
      enum: ['pending', 'validated', 'rejected'],
      default: 'pending',
    },
    validatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    validatedAt: { type: Date },
  },
  { timestamps: true },
);

export const DoctorProfile = model<DoctorProfileDoc>('DoctorProfile', doctorProfileSchema);
