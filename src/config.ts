export const config = {
  sentinelApiUrl: process.env.SENTINEL_API_URL || 'http://localhost:3001',
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '5000', 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || '2', 10),
};
