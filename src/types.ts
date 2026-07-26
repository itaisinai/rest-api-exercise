export interface Organization {
  id: string;
  name: string;
  tier: 'free' | 'pro' | 'enterprise';
  createdAt: string;
}

export interface Application {
  id: string;
  organizationId: string;
  name: string;
  environment: 'development' | 'staging' | 'production';
  status: 'active' | 'inactive';
}

export interface User {
  id: string;
  email: string;
  organizationId: string;
  role: 'admin' | 'developer' | 'viewer';
  lastLoginAt?: string;
}

export interface SecurityEvent {
  id: string;
  applicationId: string;
  type:
    | 'authentication_failure'
    | 'permission_denied'
    | 'rate_limit_exceeded'
    | 'suspicious_activity'
    | 'data_access';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  userId?: string;
  ipAddress: string;
  metadata?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApplicationReportWarning {
  applicationId: string;
  message: string;
}

export interface ApplicationSecurityReport {
  applicationId: string;
  applicationName: string;
  environment: string;
  status: string;
  totalEvents: number;
  criticalEventCount: number;
  highEventCount: number;
  affectedUserCount: number;
  latestEventAt: string | null;
}

export interface OrganizationSecurityReport {
  organizationId: string;
  organizationName: string;
  applicationCount: number;
  activeApplicationCount: number;
  userCount: number;
  activeUserCount: number;
  totalSecurityEvents: number;
  eventsBySeverity: { critical: number; high: number; medium: number; low: number; };
  applications: ApplicationSecurityReport[];
  warnings: ApplicationReportWarning[];
}