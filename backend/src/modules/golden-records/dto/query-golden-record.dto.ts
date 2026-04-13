import { z } from 'zod';
import { PaginationSchema } from '../../../shared/utils/pagination';

export const QueryGoldenRecordSchema = PaginationSchema.extend({
  search: z.string().optional(),           // searches dealershipLegalName, dealerGroupName
  recordStatus: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  dealerGroupName: z.string().optional(),
  sourceDealerGroupId: z.string().uuid().optional(),
});

export type QueryGoldenRecordDto = z.infer<typeof QueryGoldenRecordSchema>;
