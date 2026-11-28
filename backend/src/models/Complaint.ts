import { Schema, model, Types } from 'mongoose';
import type { ComplaintPriority, ComplaintStatus } from '../types';

export interface ComplaintDoc {
  _id: Types.ObjectId;
  number: string;
  patientId: Types.ObjectId;
  motif: string;
  relatedAnalysis?: string;
  message: string;
  attachmentUrl?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  adminResponse?: string;
  assignedAdminId?: Types.ObjectId;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const complaintSchema = new Schema<ComplaintDoc>(
  {
    number: { type: String, required: true, unique: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
    motif: { type: String, required: true },
    relatedAnalysis: { type: String },
    message: { type: String, required: true },
    attachmentUrl: { type: String },
    priority: { type: String, enum: ['hi', 'mid', 'lo'], default: 'mid' },
    status: { type: String, enum: ['open', 'prog', 'done'], default: 'open' },
    adminResponse: { type: String },
    assignedAdminId: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  { timestamps: true },
);

export const Complaint = model<ComplaintDoc>('Complaint', complaintSchema);
