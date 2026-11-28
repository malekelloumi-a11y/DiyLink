import { z } from 'zod';

export const registerSchema = z.object({
  role: z.enum(['patient', 'medecin']),
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  labId: z.string().min(1),
  licenceNumber: z.string().optional(),
  justificationFileUrl: z.string().optional(),
  locale: z.enum(['fr', 'ar', 'en', 'de']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6),
});
