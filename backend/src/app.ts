import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { errorMiddleware } from './middleware/error.middleware';
import { goldenRecordsRouter } from './modules/golden-records/golden-records.router';
import { goldenRecordVersionsRouter } from './modules/golden-record-versions/golden-record-versions.router';
import { goldenRecordAuditsRouter } from './modules/golden-record-audits/golden-record-audits.router';
import { processingRunsRouter } from './modules/processing-runs/processing-runs.router';

const app = express();

// ─── Security & utilities ─────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: config.allowedOrigins,
    methods: ['GET', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(compression());
app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));
app.use(express.json());

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', module: 'mdm_downstream', timestamp: new Date().toISOString() });
});

// ─── API routes ───────────────────────────────────────────────────────────────
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/golden-records`, goldenRecordsRouter);
app.use(`${API_PREFIX}/golden-records`, goldenRecordVersionsRouter); // nested: /golden-records/:id/versions
app.use(`${API_PREFIX}/golden-records`, goldenRecordAuditsRouter);   // nested: /golden-records/:id/audit
app.use(`${API_PREFIX}/processing-runs`, processingRunsRouter);

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Error handler ────────────────────────────────────────────────────────────
app.use(errorMiddleware);

export { app };
