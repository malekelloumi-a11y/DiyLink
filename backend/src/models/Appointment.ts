import { Schema, model, Types } from 'mongoose';
import type { AppointmentStatus } from '../types';

export interface AppointmentDoc {
  _id: Types.ObjectId;
  patientId: Types.ObjectId;
  labId: Types.ObjectId;
  doctorId?: Types.ObjectId;
  analysisTypeId: Types.ObjectId;
  requestedDate: string;
  requestedTime?: string;
  confirmedDate?: string;
  confirmedTime?: string;
  status: AppointmentStatus;
  prescriberName?: string;
  prescriptionFileUrl?: string;
  preparationInstructions?: string;
  messageToPatient?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<AppointmentDoc>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
    labId: { type: Schema.Types.ObjectId, ref: 'Lab', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'DoctorProfile' },
    analysisTypeId: { type: Schema.Types.ObjectId, ref: 'AnalysisType', required: true },
    requestedDate: { type: String, required: true },
    requestedTime: { type: String },
    confirmedDate: { type: String },
    confirmedTime: { type: String },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'refused', 'postponed', 'cancelled'],
      default: 'pending',
    },
    prescriberName: { type: String },
    prescriptionFileUrl: { type: String },
    preparationInstructions: { type: String },
    messageToPatient: { type: String },
  },
  { timestamps: true },
);

export const Appointment = model<AppointmentDoc>('Appointment', appointmentSchema);
