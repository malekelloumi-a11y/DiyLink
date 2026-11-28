import type { HydratedDocument, Types } from 'mongoose';
import { PatientProfile, PatientProfileDoc } from '../models/PatientProfile';
import { Result, ResultDoc } from '../models/Result';

export interface PatientOverview {
  patient: HydratedDocument<PatientProfileDoc>;
  lastResult: HydratedDocument<ResultDoc> | null;
  trend: 'up' | 'down' | 'flat' | null;
  status: 'ok' | 'ctrl' | 'new';
}

const NEW_PATIENT_WINDOW_DAYS = 30;

export async function getPatientsOverview(labId: Types.ObjectId | string): Promise<PatientOverview[]> {
  const patients = await PatientProfile.find({ labId }).sort({ lastName: 1 });
  const newThreshold = Date.now() - NEW_PATIENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  return Promise.all(
    patients.map(async (patient) => {
      const lastTwo = await Result.find({ patientId: patient.id, status: 'published' })
        .sort({ sampledAt: -1 })
        .limit(2)
        .populate('analysisTypeId');
      const lastResult = lastTwo[0] ?? null;
      let trend: PatientOverview['trend'] = null;
      if (lastTwo.length === 2) {
        if (lastTwo[0].value > lastTwo[1].value) trend = 'up';
        else if (lastTwo[0].value < lastTwo[1].value) trend = 'down';
        else trend = 'flat';
      }
      const isNew = patient.createdAt.getTime() >= newThreshold;
      const status: PatientOverview['status'] = lastResult && lastResult.interpretation !== 'in_range'
        ? 'ctrl'
        : isNew
          ? 'new'
          : 'ok';
      return { patient, lastResult, trend, status };
    }),
  );
}
