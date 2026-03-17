// Configuration for Bevita Social CRM
export const config = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // nocoDB
  nocodb: {
    url: process.env.NOCODB_URL || 'http://localhost:8080',
    apiKey: process.env.NOCODB_API_KEY || '',
    projectId: process.env.NOCODB_PROJECT_ID || ''
  },

  // Facebook
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || '',
    verifyToken: process.env.FACEBOOK_VERIFY_TOKEN || 'bevita_verify_token',
    accessToken: process.env.FACEBOOK_ACCESS_TOKEN || '',
    pageId: process.env.FACEBOOK_PAGE_ID || ''
  },

  // TikTok
  tiktok: {
    clientKey: process.env.TIKTOK_CLIENT_KEY || '',
    clientSecret: process.env.TIKTOK_CLIENT_SECRET || '',
    accessToken: process.env.TIKTOK_ACCESS_TOKEN || '',
    openId: process.env.TIKTOK_OPEN_ID || ''
  },

  // AI
  ai: {
    provider: process.env.AI_PROVIDER || 'openai', // 'openai' or 'claude'
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    claudeApiKey: process.env.CLAUDE_API_KEY || '',
    model: process.env.AI_MODEL || 'gpt-4'
  },

  // Workflow
  workflow: {
    // Timeouts in milliseconds
    b0Timeout: 2 * 60 * 60 * 1000, // 2 hours
    b1Timeout: 2 * 60 * 60 * 1000, // 2 hours
    b2Timeout: 1 * 60 * 60 * 1000, // 1 hour
    b3Timeout: 2 * 60 * 60 * 1000, // 2 hours
    b4Timeout: 1 * 60 * 60 * 1000, // 1 hour

    // Follow-up delays
    followUpDelay1: 5 * 60 * 1000,  // 5 minutes
    followUpDelay2: 2 * 60 * 60 * 1000, // 2 hours
    followUpDelay3: 24 * 60 * 60 * 1000 // 24 hours
  }
};

export default config;
