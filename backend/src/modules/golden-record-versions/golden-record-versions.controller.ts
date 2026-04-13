import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { PaginationSchema } from '../../shared/utils/pagination';
import { GoldenRecordVersionsService } from './golden-record-versions.service';

const DiffQuerySchema = z.object({
  from: z.coerce.number().int().positive(),
  to: z.coerce.number().int().positive(),
});

export const GoldenRecordVersionsController = {
  async listForRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = PaginationSchema.parse(req.query);
      const result = await GoldenRecordVersionsService.listForRecord(req.params.id, page, limit);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async getVersion(req: Request, res: Response, next: NextFunction) {
    try {
      const version = parseInt(req.params.version, 10);
      if (isNaN(version)) {
        res.status(400).json({ success: false, message: 'Invalid version number' });
        return;
      }
      const data = await GoldenRecordVersionsService.getVersion(req.params.id, version);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getDiff(req: Request, res: Response, next: NextFunction) {
    try {
      const { from, to } = DiffQuerySchema.parse(req.query);
      const data = await GoldenRecordVersionsService.getDiff(req.params.id, from, to);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};
