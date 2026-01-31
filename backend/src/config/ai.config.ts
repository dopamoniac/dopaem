import { registerAs } from '@nestjs/config';

export const aiConfig = registerAs('ai', () => ({
  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
  openaiEmbeddingModel: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
  openaiMaxTokens: parseInt(process.env.OPENAI_MAX_TOKENS, 10) || 2000,
  openaiTemperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 0.7,
  
  // Features
  enablePredictions: process.env.AI_ENABLE_PREDICTIONS === 'true',
  enableInsights: process.env.AI_ENABLE_INSIGHTS === 'true',
  enableAutomation: process.env.AI_ENABLE_AUTOMATION === 'true',
  
  // Analysis settings
  predictionConfidenceThreshold: parseFloat(process.env.AI_PREDICTION_THRESHOLD) || 0.75,
  analysisLookbackDays: parseInt(process.env.AI_ANALYSIS_LOOKBACK, 10) || 90,
  
  // Rate limits
  maxQueriesPerMinute: parseInt(process.env.AI_MAX_QUERIES_PER_MIN, 10) || 30,
  maxQueriesPerHour: parseInt(process.env.AI_MAX_QUERIES_PER_HOUR, 10) || 500,
  
  // Context
  maxContextLength: parseInt(process.env.AI_MAX_CONTEXT_LENGTH, 10) || 4000,
  contextExpiryMinutes: parseInt(process.env.AI_CONTEXT_EXPIRY, 10) || 30,
}));
