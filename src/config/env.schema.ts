import { minLength, z } from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.url(),

  JWT_SECRET: z.string().min(32),
  // JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().regex(/^\d+[smhd]$/),
  JWT_REFRESH_TTL: z.string().regex(/^\d+[smhd]$/),
  ISSUER: z.string().min(5),
  AUDIENCE: z.string().min(5),

  COOKIE_SECRET: z.base64(),

  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.email(),

  DOJAH_SECRET_KEY: z.string().min(1),
  DOJAH_APP_ID: z.string().min(1),
  DOJAH_BASE_URL: z.url(),

  PAYSTACK_SECRET_KEY: z.string().min(1).optional(),

  PORT: z.coerce.number().default(5000),

  APP_URL: z.url(),
});

export type Env = z.infer<typeof envSchema>;
