import { OrganizationService } from './services/organization-service.js';
import { SentinelApiClient } from './clients/sentinel-api.js';

async function main() {
  console.log('Sentinel Security Monitor - Starting...\n');

  const apiClient = new SentinelApiClient();
  const organizationService = new OrganizationService(apiClient);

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
        const report = await organizationService.getOrganizationSecurityReport(firstOrg.id);
        console.log(`  Total Security Events: ${report.totalSecurityEvents}`);
        console.log(`  Critical Events: ${report.eventsBySeverity.critical}`);
        console.log(`  High Events: ${report.eventsBySeverity.high}`);
        console.log(`  Medium Events: ${report.eventsBySeverity.medium}`);
        console.log(`  Low Events: ${report.eventsBySeverity.low}\n`);
      }
    }

    console.log('\nCompleted successfully');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
