import type {
  AuthUserResponseDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
  ResetPasswordWithCodeRequestDto,
  VerifyEmailRequestDto,
} from '../../../contracts/dtos/auth/auth-user.dto';
import { apiRequest } from '../client';

export function register(body: RegisterRequestDto): Promise<AuthUserResponseDto> {
  return apiRequest('/api/auth/register', { method: 'POST', body });
}

export function login(body: LoginRequestDto): Promise<AuthUserResponseDto> {
  return apiRequest('/api/auth/login', { method: 'POST', body });
}

export function me(): Promise<AuthUserResponseDto> {
  return apiRequest('/api/auth/me');
}

export function logout(): Promise<null> {
  return apiRequest('/api/auth/logout', { method: 'POST' });
}

export function forgotPassword(body: ForgotPasswordRequestDto): Promise<{ accepted: boolean }> {
  return apiRequest('/api/auth/forgot-password', { method: 'POST', body });
}

export function resetPassword(body: ResetPasswordRequestDto | ResetPasswordWithCodeRequestDto): Promise<{ reset: boolean }> {
  return apiRequest('/api/auth/reset-password', { method: 'POST', body });
}

export function verifyEmail(body: VerifyEmailRequestDto): Promise<AuthUserResponseDto> {
  return apiRequest('/api/auth/verify-email', { method: 'POST', body });
}

export function resendVerification(): Promise<{ accepted: boolean }> {
  return apiRequest('/api/auth/resend-verification', { method: 'POST' });
}
