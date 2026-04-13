import { AppError } from '../../shared/types/api.types';
import { getPaginationMeta } from '../../shared/utils/pagination';
import { QueryGoldenRecordDto } from './dto/query-golden-record.dto';
import { GoldenRecordsRepository } from './golden-records.repository';

export const GoldenRecordsService = {
  async list(query: QueryGoldenRecordDto) {
    const { records, total } = await GoldenRecordsRepository.findMany(query);
    return {
      data: records,
      pagination: getPaginationMeta(query.page, query.limit, total),
    };
  },

  async getById(id: string) {
    const record = await GoldenRecordsRepository.findById(id);
    if (!record) throw new AppError(404, `Golden record ${id} not found`);
    return record;
  },

  async getBySourceDealershipId(sourceDealershipId: string) {
    const record = await GoldenRecordsRepository.findBySourceDealershipId(sourceDealershipId);
    if (!record) {
      throw new AppError(404, `No golden record found for source dealership ${sourceDealershipId}`);
    }
    return record;
  },

  async getStats() {
    return GoldenRecordsRepository.getStats();
  },
};
