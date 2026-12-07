import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db.js';
import outreachRoutes from './routes/outreachRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure MongoDB connection is established when running in serverless environments (e.g. Vercel).
app.use('/api', async (req, res, next) => {
  await connectDatabase();
  next();
});

app.use('/api', outreachRoutes);
app.use(errorHandler);

export default app;
