import { PatientProfile, PatientProfileDoc } from '../models/PatientProfile';
import { DoctorProfile, DoctorProfileDoc } from '../models/DoctorProfile';
import { notFound } from '../utils/httpError';
import type { HydratedDocument } from 'mongoose';

export async function getPatientProfileOrThrow(
  userId: string,
): Promise<HydratedDocument<PatientProfileDoc>> {
  const profile = await PatientProfile.findOne({ userId });
  if (!profile) throw notFound('Profil patient introuvable.');
  return profile;
}

export async function getDoctorProfileOrThrow(
  userId: string,
): Promise<HydratedDocument<DoctorProfileDoc>> {
  const profile = await DoctorProfile.findOne({ userId });
  if (!profile) throw notFound('Profil médecin introuvable.');
  return profile;
}
