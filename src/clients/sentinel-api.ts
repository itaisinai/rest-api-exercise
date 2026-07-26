import { Application, Organization, PaginatedResponse, SecurityEvent, User } from '../types.js';
import { fetchWithTimeout, handleResponse } from '../utils/http.js';

import { config } from '../config.js';

export class SentinelApiClient {
  private baseUrl: string;

  constructor(baseUrl = config.sentinelApiUrl) {
    this.baseUrl = baseUrl;
  }

  async getOrganizations(page = 1, pageSize = 10): Promise<PaginatedResponse<Organization>> {
    try {
      const url = `${this.baseUrl}/organizations?page=${page}&pageSize=${pageSize}`;
      const response = await fetchWithTimeout(url);
      return handleResponse<PaginatedResponse<Organization>>(response);
    } catch (error) {
      console.error(`Failed to fetch organizations (page: ${page}, pageSize: ${pageSize}):`, error);
      throw error;
    }
  }

  async getOrganization(id: string): Promise<Organization> {
    try {
    const url = `${this.baseUrl}/organizations/${id}`;
      const response = await fetchWithTimeout(url);
      return handleResponse<Organization>(response);
    } catch (error) {
      console.error(`Failed to fetch organization with ID ${id}:`, error);
      throw error;
    }
  }

  async getApplications(
    organizationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<Application>> {
    try {
    const url = `${this.baseUrl}/applications?organizationId=${organizationId}&page=${page}&pageSize=${pageSize}`;
      const response = await fetchWithTimeout(url);
      return handleResponse<PaginatedResponse<Application>>(response);
    } catch (error) {
      console.error(`Failed to fetch applications for organization ID ${organizationId} (page: ${page}, pageSize: ${pageSize}):`, error);
      throw error;
    }
  }

  async getUsers(
    organizationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<User>> {
    try {
      const url = `${this.baseUrl}/users?organizationId=${organizationId}&page=${page}&pageSize=${pageSize}`;
      const response = await fetchWithTimeout(url);
      return handleResponse<PaginatedResponse<User>>(response);
    } catch (error) {
      console.error(`Failed to fetch users for organization ID ${organizationId} (page: ${page}, pageSize: ${pageSize}):`, error);
      throw error;
    }
  }

  async getSecurityEvents(
    applicationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<SecurityEvent>> {
    try {
      const url = `${this.baseUrl}/security-events?applicationId=${applicationId}&page=${page}&pageSize=${pageSize}`;
      const response = await fetchWithTimeout(url);
      return handleResponse<PaginatedResponse<SecurityEvent>>(response);
    } catch (error) {
      console.error(`Failed to fetch security events for application ID ${applicationId} (page: ${page}, pageSize: ${pageSize}):`, error);
      throw error;
    }
  }
}
