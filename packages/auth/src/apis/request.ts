import axios from 'axios';
import { z } from 'zod';

const client = axios.create({
  baseURL: '/api',
  allowAbsoluteUrls: false,
  adapter: 'fetch',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
  responseType: 'json',
  validateStatus: () => true,
  fetchOptions: { mode: 'same-origin', cache: 'no-store', redirect: 'manual' },
});

const envelopeSchema = z.object({
  code: z.number().int(),
  key: z.string().nullable(),
  msg: z.string().nullable(),
  data: z.unknown().refine((value) => value !== undefined),
});
const errorCodeSchema = envelopeSchema.pick({ code: true });

type ApiErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'http'
  | 'business'
  | 'invalid-response'
  | 'invalid-input';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status?: number,
    readonly code?: number
  ) {
    super(kind);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  params?: object;
  body?: object;
  signal?: AbortSignal;
}

export async function requestJson<T>(
  endpoint: `/${string}`,
  schema: z.ZodType<T>,
  { method = 'GET', params, body, signal }: RequestOptions = {}
): Promise<T> {
  const response = await client
    .request<unknown>({
      url: endpoint,
      method,
      params,
      data: body,
      headers: body === undefined ? { 'Content-Type': false } : undefined,
      signal,
    })
    .catch((error: unknown) => {
      if (signal?.aborted || axios.isCancel(error)) throw new ApiError('cancelled');
      if (axios.isAxiosError(error) && error.code === 'ETIMEDOUT') throw new ApiError('timeout');
      throw new ApiError('network');
    });

  const { status, headers } = response;
  if (status === 0 || (status >= 300 && status < 400)) {
    throw new ApiError('invalid-response', status);
  }

  const header = headers['content-type'];
  const contentType =
    typeof header === 'string' ? header.split(';', 1)[0].trim().toLowerCase() : '';
  const bodyForValidation =
    contentType === 'application/json' || contentType.endsWith('+json') ? response.data : undefined;
  if (status < 200 || status >= 300) {
    const kind = status === 401 ? 'unauthorized' : status === 403 ? 'forbidden' : 'http';
    throw new ApiError(kind, status, errorCodeSchema.safeParse(bodyForValidation).data?.code);
  }

  const envelope = envelopeSchema.safeParse(bodyForValidation).data;
  if (!envelope) throw new ApiError('invalid-response', status);
  if (envelope.code !== 200) throw new ApiError('business', status, envelope.code);

  const result = schema.safeParse(envelope.data);
  if (!result.success) throw new ApiError('invalid-response', status, envelope.code);
  return result.data;
}

export async function requestVoid(endpoint: `/${string}`, options?: RequestOptions): Promise<void> {
  await requestJson(endpoint, z.null(), options);
}
