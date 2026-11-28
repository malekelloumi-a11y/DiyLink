import { Schema, model, Types } from 'mongoose';

export interface PatientProfileDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  patientCode: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  sex?: 'F' | 'M';
  phone?: string;
  height?: string;
  weight?: string;
  bloodGroup?: string;
  diabetesType?: 'type1' | 'type2' | null;
  followUpType?: string;
  medicalHistory?: string;
  currentTreatments?: string;
  labId?: Types.ObjectId;
  referringDoctorId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const patientProfileSchema = new Schema<PatientProfileDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    patientCode: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    birthDate: { type: String },
    sex: { type: String, enum: ['F', 'M'] },
    phone: { type: String },
    height: { type: String },
    weight: { type: String },
    bloodGroup: { type: String },
    diabetesType: { type: String, enum: ['type1', 'type2', null], default: null },
    followUpType: { type: String },
    medicalHistory: { type: String, default: '' },
    currentTreatments: { type: String, default: '' },
    labId: { type: Schema.Types.ObjectId, ref: 'Lab' },
    referringDoctorId: { type: Schema.Types.ObjectId, ref: 'DoctorProfile' },
  },
  { timestamps: true },
);

export const PatientProfile = model<PatientProfileDoc>('PatientProfile', patientProfileSchema);
