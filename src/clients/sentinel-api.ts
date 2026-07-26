import { config } from '../config.js';
import { Organization, Application, User, SecurityEvent, PaginatedResponse } from '../types.js';
import { fetchWithTimeout, handleResponse } from '../utils/http.js';

export class SentinelApiClient {
  private baseUrl: string;

  constructor(baseUrl = config.sentinelApiUrl) {
    this.baseUrl = baseUrl;
  }

  async getOrganizations(page = 1, pageSize = 10): Promise<PaginatedResponse<Organization>> {
    const url = `${this.baseUrl}/organizations?page=${page}&pageSize=${pageSize}`;
    const response = await fetchWithTimeout(url);
    return handleResponse<PaginatedResponse<Organization>>(response);
  }

  async getOrganization(id: string): Promise<Organization> {
    const url = `${this.baseUrl}/organizations/${id}`;
    const response = await fetchWithTimeout(url);
    return handleResponse<Organization>(response);
  }

  async getApplications(
    organizationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<Application>> {
    const url = `${this.baseUrl}/applications?organizationId=${organizationId}&page=${page}&pageSize=${pageSize}`;
    const response = await fetchWithTimeout(url);
    return handleResponse<PaginatedResponse<Application>>(response);
  }

  async getUsers(
    organizationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<User>> {
    const url = `${this.baseUrl}/users?organizationId=${organizationId}&page=${page}&pageSize=${pageSize}`;
    const response = await fetchWithTimeout(url);
    return handleResponse<PaginatedResponse<User>>(response);
  }

  async getSecurityEvents(
    applicationId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedResponse<SecurityEvent>> {
    const url = `${this.baseUrl}/security-events?applicationId=${applicationId}&page=${page}&pageSize=${pageSize}`;
    const response = await fetchWithTimeout(url);
    return handleResponse<PaginatedResponse<SecurityEvent>>(response);
  }
}
