import { z } from 'zod';

export const createAppointmentSchema = z.object({
  labId: z.string().min(1),
  analysisTypeId: z.string().min(1),
  requestedDate: z.string().min(1),
  requestedTime: z.string().optional(),
  prescriberName: z.string().optional(),
  prescriptionFileUrl: z.string().optional(),
});

export const respondAppointmentSchema = z.object({
  action: z.enum(['confirm', 'refuse', 'postpone']),
  confirmedDate: z.string().optional(),
  confirmedTime: z.string().optional(),
  messageToPatient: z.string().optional(),
});
