import { z } from 'zod';

export const createClientSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  phone: z.string().min(10, 'A valid phone number is required'),
  email: z.string().email('A valid email is required').optional(),
  address: z.string().optional(),
  nationalId: z.string().optional(),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;

export const updateClientSchema = createClientSchema.partial();

export type UpdateClientInput = z.infer<typeof updateClientSchema>;
