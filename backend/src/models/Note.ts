import { Schema, model, Types } from 'mongoose';
import type { NoteSubject } from '../types';

export interface NoteDoc {
  _id: Types.ObjectId;
  patientId: Types.ObjectId;
  doctorId: Types.ObjectId;
  subject: NoteSubject;
  message: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<NoteDoc>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'DoctorProfile', required: true },
    subject: {
      type: String,
      enum: ['glycemie', 'hba1c', 'alimentation', 'rappel'],
      default: 'glycemie',
    },
    message: { type: String, required: true, maxlength: 500 },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Note = model<NoteDoc>('Note', noteSchema);
