import { ENV } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { RESUME_DIR } from './services/resumeService.js';
import app from './app.js';

async function startServer() {
  app.listen(ENV.PORT, () => {
    console.log(`[Outreach Server] Running on http://localhost:${ENV.PORT}`);
    console.log(`[Resume Directory] Watching: ${RESUME_DIR}`);
  });
  await connectDatabase();
}

startServer();
