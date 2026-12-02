import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  category: z.string().min(1),
  brand: z.string().optional(),
  price: z.number().min(0),
  stock: z.number().min(0).optional(),
  stockAlertThreshold: z.number().min(0).optional(),
  description: z.string().optional(),
  labIds: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published']).optional(),
});

export const updateProductSchema = createProductSchema.partial();
