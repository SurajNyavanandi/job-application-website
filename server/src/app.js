import express from 'express';
import cors from 'cors';
import outreachRoutes from './routes/outreachRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api', outreachRoutes);
app.use(errorHandler);

export default app;
