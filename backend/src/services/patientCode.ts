import { nextSequence } from '../models/Counter';

export async function generatePatientCode(): Promise<string> {
  const seq = await nextSequence('patientCode', 1000);
  return `P-${seq}`;
}

export async function generateComplaintNumber(): Promise<string> {
  const seq = await nextSequence('complaintNumber', 2000);
  return `R-${seq}`;
}
