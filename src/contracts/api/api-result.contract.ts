import type { ApiErrorBody } from '../errors/api-error';

export interface ApiSuccess<TData> {
  ok: true;
  data: TData;
}

export interface ApiFailure {
  ok: false;
  error: ApiErrorBody;
}

export type ApiResult<TData> = ApiSuccess<TData> | ApiFailure;
