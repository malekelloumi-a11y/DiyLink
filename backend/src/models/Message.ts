import { Schema, model, Types } from 'mongoose';
import type { Role } from '../types';

export interface MessageDoc {
  _id: Types.ObjectId;
  patientId: Types.ObjectId;
  doctorId: Types.ObjectId;
  senderRole: Role;
  body: string;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<MessageDoc>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'DoctorProfile', required: true },
    senderRole: { type: String, enum: ['patient', 'medecin'], required: true },
    body: { type: String, required: true },
    readAt: { type: Date },
  },
  { timestamps: true },
);

messageSchema.index({ patientId: 1, doctorId: 1, createdAt: 1 });

export const Message = model<MessageDoc>('Message', messageSchema);
