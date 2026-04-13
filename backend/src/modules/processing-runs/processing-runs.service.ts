import { AppError } from '../../shared/types/api.types';
import { getPaginationMeta } from '../../shared/utils/pagination';
import { QueryProcessingRunDto } from './dto/query-processing-run.dto';
import { ProcessingRunsRepository } from './processing-runs.repository';

export const ProcessingRunsService = {
  async list(query: QueryProcessingRunDto) {
    const { runs, total } = await ProcessingRunsRepository.findMany(query);
    return { data: runs, pagination: getPaginationMeta(query.page, query.limit, total) };
  },

  async getById(id: string) {
    const run = await ProcessingRunsRepository.findById(id);
    if (!run) throw new AppError(404, `Processing run ${id} not found`);
    return run;
  },

  async getLatest() {
    return ProcessingRunsRepository.getLatest();
  },

  async getAffectedRecords(id: string, page: number, limit: number) {
    const run = await ProcessingRunsRepository.findById(id);
    if (!run) throw new AppError(404, `Processing run ${id} not found`);

    const { audits, total } = await ProcessingRunsRepository.getAffectedRecords(id, page, limit);
    return { data: audits, pagination: getPaginationMeta(page, limit, total) };
  },
};
