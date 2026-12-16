import express from 'express';
import { globalErrorHandler } from './middleware/globalErrorHandler.js';
export const app: express.Application = express();

app.use(express.json());

//health check endpoint
app.use('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(globalErrorHandler);
