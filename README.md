# Sentinel Security Monitor

A backend service for monitoring security events across cloud applications. This service integrates with the Sentinel API to fetch and analyze security events, organizations, applications, and users.

## Product Context

Sentinel Security Monitor helps platform teams track security incidents across their application portfolio. The service connects to Sentinel's REST API to retrieve security event data and provide aggregated insights for security operations teams.

## Prerequisites

- Node.js 20.x or later
- npm

## Setup

Install dependencies:

```bash
npm install
```

## Available Commands

### Development

Start the mock API server (required for running the application and tests):

```bash
npm run mock-api
```

Run the application in development mode:

```bash
npm run dev
```

### Building

Compile TypeScript to JavaScript:

```bash
npm run build
```

Run the compiled application:

```bash
npm start
```

### Testing

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Code Quality

Type check:

```bash
npm run type-check
```

Lint:

```bash
npm run lint
```

Format code:

```bash
npm run format
```

Check formatting:

```bash
npm run format:check
```

## Architecture Overview

The codebase is organized into several layers:

### Types (`src/types.ts`)

Core TypeScript interfaces for domain entities:
- `Organization` - Customer organizations using the platform
- `Application` - Applications belonging to organizations
- `User` - Users within organizations
- `SecurityEvent` - Security incidents recorded by applications
- `PaginatedResponse<T>` - Standard pagination wrapper
- `ApiError` - Error response format

### API Clients (`src/clients/`)

**SentinelApiClient** - HTTP client for the Sentinel REST API
- Handles authentication and request formatting
- Implements pagination support
- Provides methods for fetching organizations, applications, users, and security events

### Services (`src/services/`)

**OrganizationService** - Business logic for organization operations
- `getOrganizationDetails()` - Fetches organization with all applications
- `listOrganizations()` - Retrieves all organizations with pagination handling

**SecurityEventService** - Business logic for security event operations  
- `getEventSummary()` - Aggregates security events by severity level

### Utilities (`src/utils/`)

**http.ts** - HTTP utility functions
- `fetchWithTimeout()` - Fetch with configurable timeout
- `handleResponse()` - Response parsing and error handling
- `HttpError` - Custom error class for HTTP failures

### Configuration (`src/config.ts`)

Environment-based configuration:
- `SENTINEL_API_URL` - Base URL for the Sentinel API (default: http://localhost:3001)
- `REQUEST_TIMEOUT` - Request timeout in milliseconds (default: 5000)
- `MAX_RETRIES` - Maximum retry attempts (default: 2)

## Sentinel API

The mock Sentinel API simulates a production REST service with realistic behavior.

### Starting the Mock API

In a separate terminal:

```bash
npm run mock-api
```

The server runs on `http://localhost:3001` by default.

### Available Endpoints

**Organizations**

- `GET /organizations?page=1&pageSize=10` - List organizations
- `GET /organizations/:id` - Get organization by ID

**Applications**

- `GET /applications?organizationId=org-1&page=1&pageSize=10` - List applications for an organization

**Users**

- `GET /users?organizationId=org-1&page=1&pageSize=10` - List users in an organization

**Security Events**

- `GET /security-events?applicationId=app-1&page=1&pageSize=10` - List security events for an application

### Mock API Behavior

The mock API simulates real-world conditions:

- **Pagination** - All list endpoints support `page` and `pageSize` parameters
- **Network latency** - Random delays (10% of requests have ~1s delay)
- **Service failures** - 5% of requests return `503 Service Unavailable`
- **Rate limiting** - 8% of security event requests return `429 Rate Limit Exceeded`
- **Error responses** - Proper HTTP status codes and error message format
- **Missing optional fields** - Some user records may lack `lastLoginAt`

### Sample Data

The mock API contains:
- 3 organizations (Acme Corporation, TechStart Inc, DevShop)
- 6 applications across different environments
- 6 users with varying roles
- 8 security events with different severity levels

## Running Tests

The test suite requires the mock API to be running. The test setup automatically starts the mock server before running tests.

Simply run:

```bash
npm test
```

Tests cover:
- Organization service operations
- Security event aggregation
- HTTP error handling
- API client functionality

## Current Functionality

The service currently implements:

1. **Organization listing** - Fetches all organizations with pagination
2. **Organization details** - Gets organization info with associated applications  
3. **Security event summarization** - Aggregates events by severity for an application

The main entry point (`src/index.ts`) demonstrates usage by:
- Loading all organizations
- Fetching details for the first organization
- Retrieving security event summary for the first application
