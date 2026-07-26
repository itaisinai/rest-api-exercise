import { describe, it, expect } from 'vitest';
import { fetchWithTimeout, handleResponse, HttpError } from '../src/utils/http.js';

describe('HTTP utilities', () => {
  it('should fetch with timeout successfully', async () => {
    const response = await fetchWithTimeout(
      'http://localhost:3001/organizations?page=1&pageSize=1'
    );
    expect(response.ok).toBe(true);
  });

  it('should handle successful response', async () => {
    const response = await fetchWithTimeout(
      'http://localhost:3001/organizations?page=1&pageSize=1'
    );
    const data = await handleResponse(response);
    expect(data).toHaveProperty('data');
    expect(data).toHaveProperty('page');
  });

  it('should throw HttpError on non-OK response', async () => {
    const response = await fetchWithTimeout('http://localhost:3001/organizations/nonexistent');

    try {
      await handleResponse(response);
      throw new Error('Should have thrown HttpError');
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).statusCode).toBe(404);
    }
  });
});
