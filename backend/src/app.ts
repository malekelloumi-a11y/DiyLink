import path from 'node:path';
import express, { type Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import patientsRoutes from './routes/patients';
import labsRoutes from './routes/labs';
import analysisTypesRoutes from './routes/analysisTypes';
import appointmentsRoutes from './routes/appointments';
import resultsRoutes from './routes/results';
import notesRoutes from './routes/notes';
import messagesRoutes from './routes/messages';
import complaintsRoutes from './routes/complaints';
import doctorRoutes from './routes/doctor';
import adminRoutes from './routes/admin';
import uploadsRoutes from './routes/uploads';

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/patients', patientsRoutes);
  app.use('/api/labs', labsRoutes);
  app.use('/api/analysis-types', analysisTypesRoutes);
  app.use('/api/appointments', appointmentsRoutes);
  app.use('/api/results', resultsRoutes);
  app.use('/api/notes', notesRoutes);
  app.use('/api/messages', messagesRoutes);
  app.use('/api/complaints', complaintsRoutes);
  app.use('/api/doctor', doctorRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/uploads', uploadsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
