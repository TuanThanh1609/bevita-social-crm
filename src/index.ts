// Main Entry Point - Bevita Social CRM

import express from 'express';
import dotenv from 'dotenv';
import config from './config';
import { facebookPlatform } from './integrations/facebook';
import { tiktokPlatform } from './integrations/tiktok';
import { followUpScheduler } from './workflows/scheduler';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Setup webhook routes
console.log('Setting up webhook routes...');
facebookPlatform.setupRoutes(app);
tiktokPlatform.setupRoutes(app);

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Bevita Social CRM',
    version: '1.0.0',
    description: 'Multi-channel messaging with AI for Bevita Spa',
    endpoints: {
      facebook: '/webhook/facebook',
      tiktok: '/webhook/tiktok',
      health: '/health'
    }
  });
});

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🌸 Bevita Social CRM - Multi-channel Messaging            ║
║                                                               ║
║   Server running on port ${PORT}                              ║
║   ─────────────────────────────────────────────────────────   ║
║                                                               ║
║   📱 Webhooks:                                               ║
║      • Facebook: http://localhost:${PORT}/webhook/facebook   ║
║      • TikTok:   http://localhost:${PORT}/webhook/tiktok     ║
║                                                               ║
║   🔗 Health:   http://localhost:${PORT}/health               ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  // Start follow-up scheduler
  followUpScheduler.start();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  followUpScheduler.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  followUpScheduler.stop();
  process.exit(0);
});

export default app;
