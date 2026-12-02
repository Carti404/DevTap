export interface AuthUserDto {
  id: string;
  username: string;
  email: string;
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
