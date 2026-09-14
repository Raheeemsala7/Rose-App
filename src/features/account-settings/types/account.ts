import { z } from 'zod';
import { updatePasswordSchema } from '../schemas/update-password.schema';

export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;

export interface AccountUser {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  gender: 'MALE' | 'FEMALE';
  photo?: string | null;
}