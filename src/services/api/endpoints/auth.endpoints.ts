import type {
  AuthUserResponseDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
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

export function resetPassword(body: ResetPasswordRequestDto): Promise<{ reset: boolean }> {
  return apiRequest('/api/auth/reset-password', { method: 'POST', body });
}
