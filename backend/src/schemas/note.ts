import { z } from 'zod';

export const createNoteSchema = z.object({
  patientId: z.string().min(1),
  subject: z.enum(['glycemie', 'hba1c', 'alimentation', 'rappel']).default('glycemie'),
  message: z.string().min(1).max(500),
});
