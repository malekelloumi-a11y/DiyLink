import { z } from 'zod';

export const sendMessageSchema = z.object({
  body: z.string().min(1),
  // Requis côté médecin pour cibler le bon patient ; ignoré côté patient (son propre médecin référent).
  patientId: z.string().optional(),
});
