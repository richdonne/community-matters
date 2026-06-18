import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import postsRoutes from './routes/posts.js';
import eventsRoutes from './routes/events.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/error-handler.js';
import { optionalAuth } from './middleware/optional-auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

const app = express();
const port = Number(process.env.PORT ?? 3000);
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
}));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : clientOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(optionalAuth);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'community-matters' });
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/admin', adminRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDistPath));

  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Community Matters server listening on port ${port}`);
});
