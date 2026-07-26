import { SentinelApiClient } from '../clients/sentinel-api.js';
import { SecurityEvent } from '../types.js';

export interface SecurityEventSummary {
  applicationId: string;
  totalEvents: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  events: SecurityEvent[];
}

export class SecurityEventService {
  constructor(private apiClient: SentinelApiClient) {}

  async getEventSummary(applicationId: string): Promise<SecurityEventSummary> {
    const events: SecurityEvent[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.apiClient.getSecurityEvents(applicationId, page, 50);
      events.push(...response.data);
      hasMore = response.hasMore;
      page++;
    }

    const criticalCount = events.filter((e) => e.severity === 'critical').length;
    const highCount = events.filter((e) => e.severity === 'high').length;
    const mediumCount = events.filter((e) => e.severity === 'medium').length;
    const lowCount = events.filter((e) => e.severity === 'low').length;

    return {
      applicationId,
      totalEvents: events.length,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
      events,
    };
  }
}
