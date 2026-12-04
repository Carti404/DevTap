import { z } from 'zod';

export const usernameSchema = z.string().trim().regex(/^[A-Za-z0-9_.-]{3,20}$/);
export const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
export const passwordSchema = z.string().min(8).max(128);

export const registerBodySchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
}).strict();

export const loginBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
}).strict();

export const forgotPasswordBodySchema = z.object({
  email: emailSchema,
}).strict();

export const otpCodeSchema = z.string().trim().regex(/^\d{6}$/);

export const resetPasswordBodySchema = z.object({
  token: z.string().min(32).max(128),
  password: passwordSchema,
}).strict();

export const resetPasswordWithCodeBodySchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
  password: passwordSchema,
}).strict();

export const verifyEmailBodySchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
}).strict();

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordBodySchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>;
export type ResetPasswordWithCodeBody = z.infer<typeof resetPasswordWithCodeBodySchema>;
export type VerifyEmailBody = z.infer<typeof verifyEmailBodySchema>;

export interface PublicUser {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
}

export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) throw result.error;
  return result.data;
}
