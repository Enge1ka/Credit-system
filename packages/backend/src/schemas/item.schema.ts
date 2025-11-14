import { z } from 'zod';
import { Decimal } from 'decimal.js';

export const createItemSchema = z.object({
  name: z.string().min(3, 'Item name is required'),
  unitPrice: z.preprocess((val) => new Decimal(val as any), z.instanceof(Decimal)),
  sku: z.string().optional(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;

export const updateItemSchema = createItemSchema.partial();

export type UpdateItemInput = z.infer<typeof updateItemSchema>;
