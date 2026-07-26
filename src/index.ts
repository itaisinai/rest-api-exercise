import { SentinelApiClient } from './clients/sentinel-api.js';
import { OrganizationService } from './services/organization-service.js';
import { SecurityEventService } from './services/security-event-service.js';

async function main() {
  console.log('Sentinel Security Monitor - Starting...\n');

  const apiClient = new SentinelApiClient();
  const organizationService = new OrganizationService(apiClient);
  const securityEventService = new SecurityEventService(apiClient);

  try {
    const organizations = await organizationService.listOrganizations();
    console.log(`Found ${organizations.length} organizations\n`);

    if (organizations.length > 0) {
      const firstOrg = organizations[0];
      console.log(`Loading details for: ${firstOrg.name} (${firstOrg.id})`);

      const details = await organizationService.getOrganizationDetails(firstOrg.id);
      console.log(`  Applications: ${details.applicationCount}`);
      console.log(`  Tier: ${details.organization.tier}\n`);

      if (details.applications.length > 0) {
        const firstApp = details.applications[0];
        console.log(`Checking security events for: ${firstApp.name} (${firstApp.id})`);

        const summary = await securityEventService.getEventSummary(firstApp.id);
        console.log(`  Total events: ${summary.totalEvents}`);
        console.log(`  Critical: ${summary.criticalCount}`);
        console.log(`  High: ${summary.highCount}`);
        console.log(`  Medium: ${summary.mediumCount}`);
        console.log(`  Low: ${summary.lowCount}`);
      }
    }

    console.log('\nCompleted successfully');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
