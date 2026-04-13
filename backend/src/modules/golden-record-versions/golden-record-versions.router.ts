import { Router } from 'express';
import { GoldenRecordVersionsController } from './golden-record-versions.controller';

export const goldenRecordVersionsRouter = Router();

// GET /api/v1/golden-records/:id/versions
goldenRecordVersionsRouter.get('/:id/versions', GoldenRecordVersionsController.listForRecord);

// GET /api/v1/golden-records/:id/versions/diff?from=1&to=3
goldenRecordVersionsRouter.get('/:id/versions/diff', GoldenRecordVersionsController.getDiff);

// GET /api/v1/golden-records/:id/versions/:version
goldenRecordVersionsRouter.get('/:id/versions/:version', GoldenRecordVersionsController.getVersion);
