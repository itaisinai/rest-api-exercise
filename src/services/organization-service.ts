import { SentinelApiClient } from '../clients/sentinel-api.js';
import { Organization, Application } from '../types.js';

export interface OrganizationWithApplications {
  organization: Organization;
  applications: Application[];
  applicationCount: number;
}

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
}
