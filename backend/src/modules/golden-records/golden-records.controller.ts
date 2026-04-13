import { NextFunction, Request, Response } from 'express';
import { QueryGoldenRecordSchema } from './dto/query-golden-record.dto';
import { GoldenRecordsService } from './golden-records.service';

export const GoldenRecordsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const query = QueryGoldenRecordSchema.parse(req.query);
      const result = await GoldenRecordsService.list(query);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await GoldenRecordsService.getById(req.params.id);
      res.json({ success: true, data: record });
    } catch (err) {
      next(err);
    }
  },

  async getBySourceDealershipId(req: Request, res: Response, next: NextFunction) {
    try {
      const record = await GoldenRecordsService.getBySourceDealershipId(req.params.sourceDealershipId);
      res.json({ success: true, data: record });
    } catch (err) {
      next(err);
    }
  },

  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await GoldenRecordsService.getStats();
      res.json({ success: true, data: stats });
    } catch (err) {
      next(err);
    }
  },
};
