import { PrismaClient } from '@prisma/client';
import { app } from './app';
import { config } from './config';

const prisma = new PrismaClient({
  log: config.env === 'development' ? ['warn', 'error'] : ['error'],
});

async function main() {
  // Verify DB connectivity on startup
  await prisma.$connect();
  console.log('[DB] Connected to mdm_gold database (read-only)');

  app.listen(config.port, () => {
    console.log(`[Server] mdm_downstream API running on port ${config.port}`);
    console.log(`[Server] Environment: ${config.env}`);
  });
}

main().catch((err) => {
  console.error('[Startup Error]', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
