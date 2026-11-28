import { z } from 'zod';

export const createResultSchema = z.object({
  patientId: z.string().min(1),
  analysisTypeId: z.string().min(1),
  appointmentId: z.string().optional(),
  value: z.number(),
  unit: z.string().min(1),
  sampledAt: z.string().min(1),
  labComment: z.string().optional(),
  attachmentUrl: z.string().optional(),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const updateResultSchema = createResultSchema.partial().extend({
  status: z.enum(['draft', 'published']).optional(),
});
