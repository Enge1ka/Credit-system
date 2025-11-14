import { z } from 'zod';
import { Decimal } from 'decimal.js';

export const updateConfigSchema = z.object({
  GRACE_PERIOD_DAYS: z.number().int().positive().optional(),
  LATE_FEE_TYPE: z.enum(['flat', 'percent']).optional(),
  LATE_FEE_VALUE: z.preprocess((val) => val ? new Decimal(val as any) : undefined, z.instanceof(Decimal).optional()),
  ANNUAL_LATE_INTEREST_PCT: z.preprocess((val) => val ? new Decimal(val as any) : undefined, z.instanceof(Decimal).optional()),
  MAX_INTEREST_DAYS_CAP: z.number().int().positive().optional().nullable(),
});

export type UpdateConfigInput = z.infer<typeof updateConfigSchema>;
