import { Router } from 'express';
import { ProcessingRunsController } from './processing-runs.controller';

export const processingRunsRouter = Router();

// GET /api/v1/processing-runs/latest
processingRunsRouter.get('/latest', ProcessingRunsController.getLatest);

// GET /api/v1/processing-runs
processingRunsRouter.get('/', ProcessingRunsController.list);

// GET /api/v1/processing-runs/:id
processingRunsRouter.get('/:id', ProcessingRunsController.getById);

// GET /api/v1/processing-runs/:id/affected-records
processingRunsRouter.get('/:id/affected-records', ProcessingRunsController.getAffectedRecords);
