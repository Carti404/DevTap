export interface AuthUserDto {
  id: string;
  username: string;
  email: string;
  /** Ausente en respuestas de backends antiguos: se trata como no verificado. */
  emailVerified?: boolean;
}

export interface AuthUserResponseDto {
  user: AuthUserDto;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterRequestDto {
  username: string;
  email: string;
  password: string;
}

export interface ForgotPasswordRequestDto {
  email: string;
}

export interface ResetPasswordRequestDto {
  token: string;
  password: string;
}

export interface ResetPasswordWithCodeRequestDto {
  email: string;
  code: string;
  password: string;
}

export interface VerifyEmailRequestDto {
  email: string;
  code: string;
}
