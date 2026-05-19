import { z } from 'zod';

export const CreatePayoutValidator = z.object({
  vendor_id: z.string().min(1, { message: 'Vendor is required' }),
  amount: z
    .number()
    .positive({ message: 'Amount must be greater than 0' }),
  mode: z.enum(['UPI', 'IMPS', 'NEFT']),
  note: z.string().optional().or(z.literal('')),
});

export const RejectPayoutValidator = z.object({
  decision_reason: z
    .string()
    .min(1, { message: 'Rejection reason is required' })
    .min(3, { message: 'Rejection reason must be at least 3 characters' })
    .max(500, { message: 'Reason must be less than 500 characters' }),
});

export type CreatePayoutInput = z.infer<typeof CreatePayoutValidator>;
export type RejectPayoutInput = z.infer<typeof RejectPayoutValidator>;
