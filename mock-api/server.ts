import { createServer, IncomingMessage, ServerResponse } from 'http';
import { URL } from 'url';
import { organizations, applications, users, securityEvents } from './data.js';
import { PaginatedResponse, ApiError } from '../src/types.js';

const PORT = 3001;
const ENABLE_RANDOM_FAILURES = process.env.MOCK_API_FAILURES === 'true';

function paginate<T>(items: T[], page: number, pageSize: number): PaginatedResponse<T> {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const data = items.slice(start, end);

  return {
    data,
    page,
    pageSize,
    total: items.length,
    hasMore: end < items.length,
  };
}

function sendJson(res: ServerResponse, data: unknown, statusCode = 200) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function sendError(res: ServerResponse, statusCode: number, code: string, message: string) {
  const error: ApiError = { code, message };
  sendJson(res, error, statusCode);
}

function simulateNetworkDelay(): Promise<void> {
  const delay = ENABLE_RANDOM_FAILURES && Math.random() < 0.1 ? 1000 : Math.floor(Math.random() * 50);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '', `http://localhost:${PORT}`);
  const path = url.pathname;

  simulateNetworkDelay().then(() => {
    if (ENABLE_RANDOM_FAILURES && Math.random() < 0.05) {
      sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Service temporarily unavailable');
      return;
    }

    if (path === '/organizations') {
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);
      sendJson(res, paginate(organizations, page, pageSize));
      return;
    }

    if (path.startsWith('/organizations/')) {
      const id = path.split('/')[2];
      const org = organizations.find((o) => o.id === id);
      if (!org) {
        sendError(res, 404, 'NOT_FOUND', 'Organization not found');
        return;
      }
      sendJson(res, org);
      return;
    }

    if (path === '/applications') {
      const orgId = url.searchParams.get('organizationId');
      if (!orgId) {
        sendError(res, 400, 'MISSING_PARAMETER', 'organizationId is required');
        return;
      }

      const orgApps = applications.filter((a) => a.organizationId === orgId);
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);
      sendJson(res, paginate(orgApps, page, pageSize));
      return;
    }

    if (path === '/users') {
      const orgId = url.searchParams.get('organizationId');
      if (!orgId) {
        sendError(res, 400, 'MISSING_PARAMETER', 'organizationId is required');
        return;
      }

      const orgUsers = users.filter((u) => u.organizationId === orgId);
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);
      sendJson(res, paginate(orgUsers, page, pageSize));
      return;
    }

    if (path === '/security-events') {
      const appId = url.searchParams.get('applicationId');
      if (!appId) {
        sendError(res, 400, 'MISSING_PARAMETER', 'applicationId is required');
        return;
      }

      if (ENABLE_RANDOM_FAILURES && Math.random() < 0.08) {
        sendError(res, 429, 'RATE_LIMIT_EXCEEDED', 'Too many requests');
        return;
      }

      const appEvents = securityEvents.filter((e) => e.applicationId === appId);
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);
      sendJson(res, paginate(appEvents, page, pageSize));
      return;
    }

    sendError(res, 404, 'NOT_FOUND', 'Endpoint not found');
  });
}

const server = createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`Mock Sentinel API running on http://localhost:${PORT}`);
});
