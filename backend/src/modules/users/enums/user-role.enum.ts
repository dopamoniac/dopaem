export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  COMPANY_ADMIN = 'company_admin',
  MANAGER = 'manager',
  TEAM_LEAD = 'team_lead',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
  INVITED = 'invited',
}

export enum UserPermission {
  // Company
  MANAGE_COMPANY = 'manage_company',
  VIEW_COMPANY = 'view_company',
  
  // Users
  MANAGE_USERS = 'manage_users',
  VIEW_USERS = 'view_users',
  
  // Projects
  MANAGE_PROJECTS = 'manage_projects',
  VIEW_PROJECTS = 'view_projects',
  CREATE_PROJECTS = 'create_projects',
  
  // Tasks
  MANAGE_TASKS = 'manage_tasks',
  VIEW_TASKS = 'view_tasks',
  ASSIGN_TASKS = 'assign_tasks',
  
  // Finance
  MANAGE_FINANCE = 'manage_finance',
  VIEW_FINANCE = 'view_finance',
  CREATE_INVOICES = 'create_invoices',
  
  // HR
  MANAGE_HR = 'manage_hr',
  VIEW_HR = 'view_hr',
  
  // Analytics
  VIEW_ANALYTICS = 'view_analytics',
  EXPORT_REPORTS = 'export_reports',
  
  // AI
  USE_AI = 'use_ai',
  
  // Integrations
  MANAGE_INTEGRATIONS = 'manage_integrations',
  
  // Automations
  MANAGE_AUTOMATIONS = 'manage_automations',
}
