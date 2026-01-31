import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  type: 'postgres' as const,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'dopaem',
  password: process.env.DB_PASSWORD || 'dopaem123',
  database: process.env.DB_NAME || 'dopaem',
  
  // Connection pool
  poolSize: parseInt(process.env.DB_POOL_SIZE, 10) || 20,
  connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT, 10) || 5000,
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT, 10) || 30000,
  
  // SSL
  ssl: process.env.DB_SSL === 'true',
  sslRejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  
  // Migrations
  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  migrationsTableName: 'migrations',
  
  // Logging
  logging: process.env.DB_LOGGING === 'true',
  logger: process.env.DB_LOGGER || 'advanced-console',
}));
