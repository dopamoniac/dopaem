import { registerAs } from '@nestjs/config';

export const emailConfig = registerAs('email', () => ({
  // Provider: 'smtp', 'sendgrid', 'ses'
  provider: process.env.EMAIL_PROVIDER || 'smtp',
  
  // SMTP settings
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    from: process.env.SMTP_FROM || 'Dopaem <noreply@dopaem.com>',
  },
  
  // SendGrid
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY,
    from: process.env.SENDGRID_FROM || 'Dopaem <noreply@dopaem.com>',
  },
  
  // AWS SES
  ses: {
    accessKeyId: process.env.AWS_SES_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY,
    region: process.env.AWS_SES_REGION || 'us-east-1',
    from: process.env.AWS_SES_FROM || 'Dopaem <noreply@dopaem.com>',
  },
  
  // Templates
  templates: {
    welcome: process.env.EMAIL_TEMPLATE_WELCOME || 'd-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    passwordReset: process.env.EMAIL_TEMPLATE_PASSWORD_RESET || 'd-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    invitation: process.env.EMAIL_TEMPLATE_INVITATION || 'd-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    invoice: process.env.EMAIL_TEMPLATE_INVOICE || 'd-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    notification: process.env.EMAIL_TEMPLATE_NOTIFICATION || 'd-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  },
  
  // General
  maxRetries: parseInt(process.env.EMAIL_MAX_RETRIES, 10) || 3,
  retryDelayMs: parseInt(process.env.EMAIL_RETRY_DELAY, 10) || 5000,
}));
