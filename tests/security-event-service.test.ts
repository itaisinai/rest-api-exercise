import { describe, it, expect, beforeEach } from 'vitest';
import { SecurityEventService } from '../src/services/security-event-service.js';
import { SentinelApiClient } from '../src/clients/sentinel-api.js';

describe('SecurityEventService', () => {
  let service: SecurityEventService;

  beforeEach(() => {
    const apiClient = new SentinelApiClient('http://localhost:3001');
    service = new SecurityEventService(apiClient);
  });

  it('should fetch security event summary for an application', async () => {
    const summary = await service.getEventSummary('app-1');

    expect(summary.applicationId).toBe('app-1');
    expect(summary.totalEvents).toBeGreaterThan(0);
    expect(summary.criticalCount).toBeGreaterThanOrEqual(0);
    expect(summary.highCount).toBeGreaterThanOrEqual(0);
    expect(summary.mediumCount).toBeGreaterThanOrEqual(0);
    expect(summary.lowCount).toBeGreaterThanOrEqual(0);
    expect(summary.events).toBeInstanceOf(Array);

    const sum = summary.criticalCount + summary.highCount + summary.mediumCount + summary.lowCount;
    expect(sum).toBe(summary.totalEvents);
  });

  it('should return empty summary for application with no events', async () => {
    const summary = await service.getEventSummary('app-3');

    expect(summary.applicationId).toBe('app-3');
    expect(summary.totalEvents).toBe(0);
    expect(summary.criticalCount).toBe(0);
    expect(summary.highCount).toBe(0);
    expect(summary.mediumCount).toBe(0);
    expect(summary.lowCount).toBe(0);
    expect(summary.events).toHaveLength(0);
  });
});
