import { z } from 'zod';

export const LoginValidator = z.object({
  email: z
    .string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Invalid email address' }),
  password: z
    .string()
    .min(1, { message: 'Password is required' })
    .min(5, { message: 'Password must be at least 5 characters' }),
});

export type LoginInput = z.infer<typeof LoginValidator>;
