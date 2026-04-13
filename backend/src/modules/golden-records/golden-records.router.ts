import { Router } from 'express';
import { GoldenRecordsController } from './golden-records.controller';

export const goldenRecordsRouter = Router();

// GET /api/v1/golden-records/stats
goldenRecordsRouter.get('/stats', GoldenRecordsController.getStats);

// GET /api/v1/golden-records
goldenRecordsRouter.get('/', GoldenRecordsController.list);

// GET /api/v1/golden-records/by-source/:sourceDealershipId
goldenRecordsRouter.get(
  '/by-source/:sourceDealershipId',
  GoldenRecordsController.getBySourceDealershipId,
);

// GET /api/v1/golden-records/:id
goldenRecordsRouter.get('/:id', GoldenRecordsController.getById);
