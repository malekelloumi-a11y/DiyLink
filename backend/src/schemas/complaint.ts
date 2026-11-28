import { z } from 'zod';

export const createComplaintSchema = z.object({
  motif: z.string().min(1),
  relatedAnalysis: z.string().optional(),
  message: z.string().min(1),
  attachmentUrl: z.string().optional(),
});

export const respondComplaintSchema = z.object({
  adminResponse: z.string().min(1),
});
