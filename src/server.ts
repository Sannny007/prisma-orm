import { createApp } from './app.js';
import { db } from './lib/prisma.js';

const portValue = Number(process.env.PORT ?? '4600');
const port = Number.isInteger(portValue) && portValue > 0 ? portValue : 4600;
const server = createApp().listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});

async function shutdown() {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });

  await db.close();
}

process.once('SIGINT', () => {
  void shutdown().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
});

process.once('SIGTERM', () => {
  void shutdown().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
});
