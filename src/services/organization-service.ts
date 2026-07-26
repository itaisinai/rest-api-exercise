import type { Application, ApplicationReportWarning, ApplicationSecurityReport, Organization, OrganizationSecurityReport, SecurityEvent } from '../types.js';

import { SentinelApiClient } from '../clients/sentinel-api.js';

export interface OrganizationWithApplications {
  organization: Organization;
  applications: Application[];
  applicationCount: number;
}

type GetPaginatedCallback<T> = (page: number, limit: number) => Promise<{ data: T[]; hasMore: boolean }>;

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

  private async getAllPages<T>(fetchPage: GetPaginatedCallback<T>): Promise<T[]> {
    const items: T[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await fetchPage(page, 100);
      items.push(...response.data);
      hasMore = response.hasMore;
      page++;
    }

    return items;
  }

  private getApplicationSecurityReport(app: Application, securityEvents: SecurityEvent[]): ApplicationSecurityReport {
    // find last event timestamp for this application
    const lastEvent = securityEvents.reduce((latest, event) => {
      return !latest || new Date(event.timestamp) > new Date(latest.timestamp) ? event : latest;
    }, null as SecurityEvent | null);

    return {
      applicationId: app.id,
      applicationName: app.name,
      environment: app.environment,
      status: app.status,
      totalEvents: securityEvents.length,
      criticalEventCount: securityEvents.filter(event => event.severity === 'critical').length,
      highEventCount: securityEvents.filter(event => event.severity === 'high').length,
      affectedUserCount: new Set(securityEvents.filter(event => event.userId).map(event => event.userId)).size,
      latestEventAt: lastEvent?.timestamp || null,
    }
  }

  private reportComparator(a: ApplicationSecurityReport, b: ApplicationSecurityReport): number {
    if (a.criticalEventCount !== b.criticalEventCount) {
      return b.criticalEventCount - a.criticalEventCount;
    }
    if (a.highEventCount !== b.highEventCount) {
      return b.highEventCount - a.highEventCount;
    }
    return a.applicationName.localeCompare(b.applicationName);
  }

  private async fetchAllSecurityEventsForApplications(
    applications: Application[]
  ): Promise<{ 
    securityEventsByApp: SecurityEvent[][]; 
    warnings: ApplicationReportWarning[] 
  }> {
    const securityEventsByAppResults = await Promise.allSettled(
      applications.map(app => 
        this.getAllPages((page, pageSize) => this.apiClient.getSecurityEvents(app.id, page, pageSize))
      ));
    
    const warnings: ApplicationReportWarning[] = [];

    const securityEventsByApp = securityEventsByAppResults.map((result, index) => { 
      if (result.status === 'fulfilled') {
        return result.value;
      }
            
      warnings.push({ applicationId: applications[index].id, message: 'Failed to fetch security events for this application.' });
      return [];
    });

    return {securityEventsByApp, warnings};
  }

  async getOrganizationSecurityReport(organizationId: string): Promise<OrganizationSecurityReport> {
    try {
      const appsRequest = this.getAllPages((page, pageSize) => 
        this.apiClient.getApplications(organizationId, page, pageSize));
      const usersRequest = this.getAllPages((page, pageSize) => 
        this.apiClient.getUsers(organizationId, page, pageSize));
      const organizationDetailsRequest = this.apiClient.getOrganization(organizationId);

      const [apps, users, organizationDetails] = await Promise.all([appsRequest, usersRequest, organizationDetailsRequest]);
      
      const { securityEventsByApp, warnings } = await this.fetchAllSecurityEventsForApplications(apps);
      const allSecurityEvents = securityEventsByApp.flat();
      const applicationReports = apps.map((app, index) =>
        this.getApplicationSecurityReport(
          app,
          securityEventsByApp[index] ?? []
        )
      ).sort(this.reportComparator);

      const dateBefore30Days = (new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).toISOString();

      return {
        organizationId,
        organizationName: organizationDetails.name,
        applicationCount: apps.length,
        activeApplicationCount: apps.filter(app => app.status === 'active').length,
        userCount: users.length,
        activeUserCount: users.filter(user => user.lastLoginAt && user.lastLoginAt > dateBefore30Days).length,
        totalSecurityEvents: allSecurityEvents.length,
        eventsBySeverity: {
          critical: allSecurityEvents.filter(event => event.severity === 'critical').length,
          high: allSecurityEvents.filter(event => event.severity === 'high').length,
          medium: allSecurityEvents.filter(event => event.severity === 'medium').length,
          low: allSecurityEvents.filter(event => event.severity === 'low').length,
        },
        applications: applicationReports,
        warnings
      }
    } catch (error) {
      console.error(`Failed to fetch organization security report for ID ${organizationId}:`, error);
      throw error;
    }
  }
}
