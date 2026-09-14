import { z } from 'zod';
import { registerPayloadSchema, registerSchema } from '../schemas/register.schema';

export type Gender = 'MALE' | 'FEMALE';

export type RegisterFormValues = z.infer<typeof registerSchema>;

export type RegisterPayload = z.infer<typeof registerPayloadSchema>;