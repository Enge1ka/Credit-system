import { z } from 'zod';
import { Decimal } from 'decimal.js';

export const saleItemSchema = z.object({
  itemId: z.string().uuid('Invalid item ID'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
});

export const createSaleSchema = z.object({
  clientId: z.string().uuid('Invalid client ID'),
  downPayment: z.preprocess((val) => new Decimal(val as any), z.instanceof(Decimal)),
  months: z.number().int().positive('Months must be a positive integer'),
  startDate: z.coerce.date(),
  items: z.array(saleItemSchema).min(1, 'At least one item is required for a sale'),
  // Optional config overrides per-sale
  annualLateInterestPct: z.preprocess((val) => val ? new Decimal(val as any) : undefined, z.instanceof(Decimal).optional()),
  lateFeeType: z.enum(['flat', 'percent']).optional(),
  lateFeeValue: z.preprocess((val) => val ? new Decimal(val as any) : undefined, z.instanceof(Decimal).optional()),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
