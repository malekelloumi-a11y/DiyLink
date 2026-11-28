import { z } from 'zod';

export const createLabSchema = z.object({
  name: z.string().min(1),
  city: z.string().min(1),
  address: z.string().min(1),
  openingHours: z.string().optional(),
  analyzerModel: z.string().optional(),
  status: z.enum(['on', 'slow', 'off']).optional(),
  tags: z.array(z.string()).optional(),
  homeSampling: z.boolean().optional(),
});

export const updateLabSchema = createLabSchema.partial();
