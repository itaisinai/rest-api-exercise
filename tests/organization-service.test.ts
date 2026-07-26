import { describe, it, expect, beforeEach } from 'vitest';
import { OrganizationService } from '../src/services/organization-service.js';
import { SentinelApiClient } from '../src/clients/sentinel-api.js';

describe('OrganizationService', () => {
  let service: OrganizationService;

  beforeEach(() => {
    const apiClient = new SentinelApiClient('http://localhost:3001');
    service = new OrganizationService(apiClient);
  });

  it('should fetch organization details with applications', async () => {
    const result = await service.getOrganizationDetails('org-1');

    expect(result.organization).toBeDefined();
    expect(result.organization.id).toBe('org-1');
    expect(result.organization.name).toBe('Acme Corporation');
    expect(result.applications).toBeInstanceOf(Array);
    expect(result.applicationCount).toBeGreaterThan(0);
  });

  it('should list all organizations', async () => {
    const organizations = await service.listOrganizations();

    expect(organizations).toBeInstanceOf(Array);
    expect(organizations.length).toBeGreaterThan(0);
    expect(organizations[0]).toHaveProperty('id');
    expect(organizations[0]).toHaveProperty('name');
    expect(organizations[0]).toHaveProperty('tier');
  });
});
