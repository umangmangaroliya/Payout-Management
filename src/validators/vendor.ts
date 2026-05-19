import { z } from 'zod';

export const VendorValidator = z.object({
  name: z
    .string()
    .min(1, { message: 'Vendor name is required' })
    .max(100, { message: 'Name must be less than 100 characters' }),
  upi_id: z
    .string()
    .regex(/^[a-zA-Z0-9.\-_]+@[a-zA-Z]+$/, {
      message: 'Invalid UPI ID format (e.g., name@bank)',
    })
    .optional()
    .or(z.literal('')),
  bank_account: z
    .string()
    .regex(/^\d{9,18}$/, {
      message: 'Bank account must be between 9 and 18 digits',
    })
    .optional()
    .or(z.literal('')),
  ifsc: z
    .string()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, {
      message: 'Invalid IFSC format (e.g., SBIN0012345)',
    })
    .optional()
    .or(z.literal('')),
  is_active: z.boolean().default(true),
}).refine(
  (data) => {
    // If bank account is specified, IFSC is required
    if (data.bank_account && !data.ifsc) return false;
    // If IFSC is specified, bank account is required
    if (data.ifsc && !data.bank_account) return false;
    return true;
  },
  {
    message: 'Both Bank Account and IFSC are required if entering banking details',
    path: ['ifsc'],
  }
).refine(
  (data) => {
    // Ensure either UPI or Bank account details are entered for payment
    return !!(data.upi_id || data.bank_account);
  },
  {
    message: 'Either a UPI ID or Bank Account details must be provided',
    path: ['upi_id'],
  }
);

export type VendorInput = z.infer<typeof VendorValidator>;
export type VendorFormInput = z.input<typeof VendorValidator>;
