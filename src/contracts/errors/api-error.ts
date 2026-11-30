import type { ApiErrorCode } from './error-codes';

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  requestId?: string;
}
