import { z } from 'zod';
import { PaginationSchema } from '../../../shared/utils/pagination';

export const QueryAuditSchema = PaginationSchema.extend({
  fieldPath: z.string().optional(),           // filter by dot-notation field path
  changeType: z.enum(['ADDED', 'REMOVED', 'CHANGED']).optional(),
  version: z.coerce.number().int().positive().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
});

export type QueryAuditDto = z.infer<typeof QueryAuditSchema>;
