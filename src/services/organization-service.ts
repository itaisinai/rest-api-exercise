import type { Application, ApplicationSecurityReport, Organization, OrganizationSecurityReport, SecurityEvent } from '../types.js';

import { SentinelApiClient } from '../clients/sentinel-api.js';

export interface OrganizationWithApplications {
  organization: Organization;
  applications: Application[];
  applicationCount: number;
}

type GetPaginatedCallback<T> = (organizationId: string, page: number, limit: number) => Promise<{ data: T[]; hasMore: boolean }>;

export class OrganizationService {
  constructor(private apiClient: SentinelApiClient) {}

  async getOrganizationDetails(organizationId: string): Promise<OrganizationWithApplications> {
    const organization = await this.apiClient.getOrganization(organizationId);

    const applicationsResponse = await this.apiClient.getApplications(organizationId, 1, 100);

    return {
      organization,
      applications: applicationsResponse.data,
      applicationCount: applicationsResponse.total,
    };
  }

  async listOrganizations(): Promise<Organization[]> {
    const organizations: Organization[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await this.apiClient.getOrganizations(page, 50);
      organizations.push(...response.data);
      hasMore = response.hasMore;
      page++;
    }

    return organizations;
  }

  private async getAllFromEntity<T>(organizationId: string, getCallback: GetPaginatedCallback<T>): Promise<T[]> {
    const items: T[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await getCallback(organizationId, page, 100);
      items.push(...response.data);
      hasMore = response.hasMore;
      page++;
    }

    return items;
  }

  private getApplicationSecurityReport(app: Application, securityEvents: SecurityEvent[]): ApplicationSecurityReport {
    const appSecurityEvents = securityEvents
      .filter(event => event.applicationId === app.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return {
      applicationId: app.id,
      applicationName: app.name,
      environment: app.environment,
      status: app.status,
      totalEvents: appSecurityEvents.length,
      criticalEventCount: appSecurityEvents.filter(event => event.severity === 'critical').length,
      highEventCount: appSecurityEvents.filter(event => event.severity === 'high').length,
      affectedUserCount: new Set(appSecurityEvents.filter(event => event.userId).map(event => event.userId)).size,
      latestEventAt: appSecurityEvents[0]?.timestamp || null,
    }
  }

  async getOrganizationSecurityReport(organizationId: string): Promise<OrganizationSecurityReport> {
    const apps = await this.getAllFromEntity(organizationId, this.apiClient.getApplications);
    const users = await this.getAllFromEntity(organizationId, this.apiClient.getUsers);
    const securityEvents = await this.getAllFromEntity(organizationId, this.apiClient.getSecurityEvents);

    const organizationDetails = await this.apiClient.getOrganization(organizationId);
    const dateBefore30Days = (new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).toISOString();

    return {
      organizationId,
      organizationName: organizationDetails.name,
      applicationCount: apps.length,
      activeApplicationCount: apps.filter(app => app.status === 'active').length,
      userCount: users.length,
      activeUserCount: users.filter(user => user.lastLoginAt && user.lastLoginAt > dateBefore30Days).length,
      totalSecurityEvents: securityEvents.length,
      eventsBySeverity: {
        critical: securityEvents.filter(event => event.severity === 'critical').length,
        high: securityEvents.filter(event => event.severity === 'high').length,
        medium: securityEvents.filter(event => event.severity === 'medium').length,
        low: securityEvents.filter(event => event.severity === 'low').length,
      },
      applications: apps.map(app => this.getApplicationSecurityReport(app, securityEvents)),
    }
  }
}
