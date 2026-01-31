import { registerAs } from '@nestjs/config';

export const redisConfig = registerAs('redis', () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB, 10) || 0,
  
  // Connection
  connectTimeout: parseInt(process.env.REDIS_CONNECT_TIMEOUT, 10) || 10000,
  commandTimeout: parseInt(process.env.REDIS_COMMAND_TIMEOUT, 10) || 5000,
  
  // Retry
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: parseInt(process.env.REDIS_MAX_RETRIES, 10) || 3,
  
  // Pool
  keepAlive: parseInt(process.env.REDIS_KEEP_ALIVE, 10) || 30000,
  
  // Key prefixes
  prefix: {
    session: 'dopaem:session:',
    cache: 'dopaem:cache:',
    rateLimit: 'dopaem:ratelimit:',
    websocket: 'dopaem:ws:',
    queue: 'dopaem:queue:',
    lock: 'dopaem:lock:',
  },
}));
