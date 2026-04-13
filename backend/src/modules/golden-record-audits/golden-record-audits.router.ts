import { Router } from 'express';
import { GoldenRecordAuditsController } from './golden-record-audits.controller';

export const goldenRecordAuditsRouter = Router();

// GET /api/v1/golden-records/:id/audit
goldenRecordAuditsRouter.get('/:id/audit', GoldenRecordAuditsController.listForRecord);

// GET /api/v1/golden-records/:id/audit/versions/:version
goldenRecordAuditsRouter.get(
  '/:id/audit/versions/:version',
  GoldenRecordAuditsController.listForVersion,
);
