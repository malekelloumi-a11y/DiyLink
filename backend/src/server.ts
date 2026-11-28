import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';

async function main() {
  await connectDb();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] DiyLink API à l'écoute sur http://localhost:${env.port}`);
  });
}

main().catch((error) => {
  console.error('[server] Échec du démarrage :', error);
  process.exit(1);
});
