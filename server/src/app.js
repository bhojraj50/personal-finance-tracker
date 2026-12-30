import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRoutes } from './routes/authRoutes.js';
import { budgetRoutes } from './routes/budgetRoutes.js';
import { transactionRoutes } from './routes/transactionRoutes.js';

// Building the app apart from starting it lets the tests use it without opening a port.
export function createApp(options) {
  const app = express();
  app.set('trust proxy', 1); // Render sits in front, and the rate limiter needs the real address
  app.use(helmet());
  app.use(cors({ origin: env.clientUrls }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/auth', authRoutes(options));
  app.use('/transactions', transactionRoutes);
  app.use('/budgets', budgetRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
