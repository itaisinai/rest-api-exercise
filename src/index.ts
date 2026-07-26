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
      for (const org of organizations) {
        console.log(`Loading details for: ${org.name} (${org.id})`);

        const details = await organizationService.getOrganizationDetails(org.id);
        console.log(`  Applications: ${details.applicationCount}`);
        console.log(`  Tier: ${details.organization.tier}\n`);

        const report = await organizationService.getOrganizationSecurityReport(org.id);
        console.log(`  Total Security Events: ${report.totalSecurityEvents}`);
        console.log(`  Critical Events: ${report.eventsBySeverity.critical}`);
        console.log(`  High Events: ${report.eventsBySeverity.high}`);
        console.log(`  Medium Events: ${report.eventsBySeverity.medium}`);
        console.log(`  Low Events: ${report.eventsBySeverity.low}\n`);
        console.log('  Application Security Reports:');

        report.applications.forEach((appReport) => {
          console.log(`    - ${appReport.applicationName} (${appReport.applicationId})`);
          console.log(`      Environment: ${appReport.environment}`);
          console.log(`      Status: ${appReport.status}`);
          console.log(`      Total Events: ${appReport.totalEvents}`);
          console.log(`      Critical Events: ${appReport.criticalEventCount}`);
          console.log(`      High Events: ${appReport.highEventCount}`);
          console.log(`      Affected Users: ${appReport.affectedUserCount}`);
          console.log(`      Latest Event At: ${appReport.latestEventAt || 'N/A'}`);
          console.log('\n');
        });

        if (report.warnings.length > 0) {
          console.log('  Warnings:');
          report.warnings.forEach((warning) => {
            console.log(`    - Application ID: ${warning.applicationId}, Message: ${warning.message}`);
          });
          console.log('\n');
        }
      }
    }
    
    console.log('\nCompleted successfully');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
