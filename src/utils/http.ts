import { ApiError } from '../types.js';
import { config } from '../config.js';

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public apiError?: ApiError
  ) {
    super(apiError?.message || `HTTP Error: ${statusCode}`);
    this.name = 'HttpError';
  }
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout = config.requestTimeout
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let apiError: ApiError | undefined;
    try {
      const errorData = await response.json();
      apiError = errorData as ApiError;
    } catch {
      // Response body might not be JSON
    }
    throw new HttpError(response.status, apiError);
  }

  const data = await response.json();
  return data as T;
}
