import { AppError } from '../../shared/types/api.types';
import { getPaginationMeta } from '../../shared/utils/pagination';
import { GoldenRecordsRepository } from '../golden-records/golden-records.repository';
import { QueryAuditDto } from './dto/query-audit.dto';
import { GoldenRecordAuditsRepository } from './golden-record-audits.repository';

export const GoldenRecordAuditsService = {
  async listForRecord(goldenRecordId: string, query: QueryAuditDto) {
    const record = await GoldenRecordsRepository.findById(goldenRecordId);
    if (!record) throw new AppError(404, `Golden record ${goldenRecordId} not found`);

    const { audits, total } = await GoldenRecordAuditsRepository.findByRecordId(
      goldenRecordId,
      query,
    );
    return { data: audits, pagination: getPaginationMeta(query.page, query.limit, total) };
  },

  async listForVersion(goldenRecordId: string, version: number) {
    const record = await GoldenRecordsRepository.findById(goldenRecordId);
    if (!record) throw new AppError(404, `Golden record ${goldenRecordId} not found`);

    const audits = await GoldenRecordAuditsRepository.findByVersion(goldenRecordId, version);
    return audits;
  },
};
