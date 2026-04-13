import { NextFunction, Request, Response } from 'express';
import { QueryAuditSchema } from './dto/query-audit.dto';
import { GoldenRecordAuditsService } from './golden-record-audits.service';

export const GoldenRecordAuditsController = {
  async listForRecord(req: Request, res: Response, next: NextFunction) {
    try {
      const query = QueryAuditSchema.parse(req.query);
      const result = await GoldenRecordAuditsService.listForRecord(req.params.id, query);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async listForVersion(req: Request, res: Response, next: NextFunction) {
    try {
      const version = parseInt(req.params.version, 10);
      if (isNaN(version)) {
        res.status(400).json({ success: false, message: 'Invalid version number' });
        return;
      }
      const data = await GoldenRecordAuditsService.listForVersion(req.params.id, version);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};
