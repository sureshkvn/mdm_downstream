import { NextFunction, Request, Response } from 'express';
import { QueryProcessingRunSchema } from './dto/query-processing-run.dto';
import { PaginationSchema } from '../../shared/utils/pagination';
import { ProcessingRunsService } from './processing-runs.service';

export const ProcessingRunsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const query = QueryProcessingRunSchema.parse(req.query);
      const result = await ProcessingRunsService.list(query);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async getLatest(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await ProcessingRunsService.getLatest();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await ProcessingRunsService.getById(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getAffectedRecords(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = PaginationSchema.parse(req.query);
      const result = await ProcessingRunsService.getAffectedRecords(req.params.id, page, limit);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },
};
