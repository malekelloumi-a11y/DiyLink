import { z } from 'zod';

export const updatePatientProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  birthDate: z.string().optional(),
  sex: z.enum(['F', 'M']).optional(),
  phone: z.string().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  bloodGroup: z.string().optional(),
  diabetesType: z.enum(['type1', 'type2']).nullable().optional(),
  followUpType: z.string().optional(),
  medicalHistory: z.string().optional(),
  currentTreatments: z.string().optional(),
  labId: z.string().optional(),
});
