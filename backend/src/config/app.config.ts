import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3001,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  apiUrl: process.env.API_URL || 'http://localhost:3001',
  
  // Security
  jwtSecret: process.env.JWT_SECRET || 'dopaem-super-secret-key-change-in-production',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dopaem-refresh-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  // Bcrypt
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12,
  
  // Session
  sessionSecret: process.env.SESSION_SECRET || 'dopaem-session-secret',
  
  // Upload
  uploadMaxSize: parseInt(process.env.UPLOAD_MAX_SIZE, 10) || 10 * 1024 * 1024, // 10MB
  uploadDestination: process.env.UPLOAD_DESTINATION || './uploads',
  
  // Features
  enableAI: process.env.ENABLE_AI === 'true',
  enableRealTime: process.env.ENABLE_REALTIME === 'true',
  enableNotifications: process.env.ENABLE_NOTIFICATIONS === 'true',
  
  // Company defaults
  defaultCompanyLogo: process.env.DEFAULT_COMPANY_LOGO || '/assets/default-logo.png',
  
  // Pagination
  defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE, 10) || 20,
  maxPageSize: parseInt(process.env.MAX_PAGE_SIZE, 10) || 100,
}));
