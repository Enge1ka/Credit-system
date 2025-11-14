import { z } from 'zod';
import { Decimal } from 'decimal.js';

export const recordPaymentSchema = z.object({
  saleId: z.string().uuid('Invalid sale ID'),
  amount: z.preprocess((val) => new Decimal(val as any), z.instanceof(Decimal).positive('Payment amount must be positive')),
  method: z.string().min(3, 'Payment method is required'),
  reference: z.string().optional(),
  // Can be null if it's a general prepayment not tied to one schedule
  scheduleId: z.string().uuid('Invalid schedule ID').optional().nullable(),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
