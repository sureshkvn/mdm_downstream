import { z } from 'zod';
import { PaginationSchema } from '../../../shared/utils/pagination';

export const QueryProcessingRunSchema = PaginationSchema.extend({
  status: z.enum(['RUNNING', 'COMPLETED', 'FAILED']).optional(),
  triggeredBy: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
});

export type QueryProcessingRunDto = z.infer<typeof QueryProcessingRunSchema>;
