import { z } from 'zod';
import { emailSchema, passwordSchema } from './common';

export const loginInput = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(200),
});

export type LoginInput = z.infer<typeof loginInput>;

export const userCreateInput = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(120),
  email: emailSchema,
  password: passwordSchema,
  roleId: z.string().min(1, 'Select a role'),
  isActive: z.boolean().default(true),
});

export type UserCreateInput = z.infer<typeof userCreateInput>;

export const userUpdateInput = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: passwordSchema.optional().or(z.literal('')),
  roleId: z.string().min(1),
  isActive: z.boolean(),
});

export type UserUpdateInput = z.infer<typeof userUpdateInput>;
