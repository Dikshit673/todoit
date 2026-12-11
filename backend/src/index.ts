import { PORT, server } from './app.js';
import { prisma } from './config/prisma.js';

server.listen(PORT, () => {
  console.log(`Server running at \x1b[4;34mhttp://localhost:${PORT}\x1b[0m`);
});

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
