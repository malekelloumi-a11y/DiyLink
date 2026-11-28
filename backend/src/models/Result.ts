import { Schema, model, Types } from 'mongoose';
import type { ResultStatus, ResultInterpretation } from '../types';

/**
 * Le champ `labComment` est marqué confidentiel dans la maquette (écran Saisie des
 * résultats : « Confidentiel : inaccessible à l'administrateur »). Il ne doit JAMAIS être
 * sérialisé vers un endpoint /api/admin/* — voir routes/admin.ts et toAdminJson() ci-dessous.
 */
export interface ResultDoc {
  _id: Types.ObjectId;
  patientId: Types.ObjectId;
  doctorId: Types.ObjectId;
  labId: Types.ObjectId;
  analysisTypeId: Types.ObjectId;
  appointmentId?: Types.ObjectId;
  value: number;
  unit: string;
  referenceMin: number;
  referenceMax: number;
  interpretation: ResultInterpretation;
  status: ResultStatus;
  labComment?: string;
  attachmentUrl?: string;
  sampledAt: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const resultSchema = new Schema<ResultDoc>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'DoctorProfile', required: true },
    labId: { type: Schema.Types.ObjectId, ref: 'Lab', required: true },
    analysisTypeId: { type: Schema.Types.ObjectId, ref: 'AnalysisType', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    referenceMin: { type: Number, required: true },
    referenceMax: { type: Number, required: true },
    interpretation: {
      type: String,
      enum: ['in_range', 'above_range', 'below_range'],
      required: true,
    },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    labComment: { type: String, select: false },
    attachmentUrl: { type: String },
    sampledAt: { type: String, required: true },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);

export const Result = model<ResultDoc>('Result', resultSchema);
