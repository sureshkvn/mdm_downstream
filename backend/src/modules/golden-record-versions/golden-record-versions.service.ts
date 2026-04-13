import { AppError } from '../../shared/types/api.types';
import { getPaginationMeta } from '../../shared/utils/pagination';
import { GoldenRecordsRepository } from '../golden-records/golden-records.repository';
import { GoldenRecordVersionsRepository } from './golden-record-versions.repository';

export const GoldenRecordVersionsService = {
  async listForRecord(goldenRecordId: string, page: number, limit: number) {
    // Verify parent record exists
    const record = await GoldenRecordsRepository.findById(goldenRecordId);
    if (!record) throw new AppError(404, `Golden record ${goldenRecordId} not found`);

    const { versions, total } = await GoldenRecordVersionsRepository.findByRecordId(
      goldenRecordId,
      page,
      limit,
    );
    return { data: versions, pagination: getPaginationMeta(page, limit, total) };
  },

  async getVersion(goldenRecordId: string, version: number) {
    const v = await GoldenRecordVersionsRepository.findByVersion(goldenRecordId, version);
    if (!v) {
      throw new AppError(404, `Version ${version} not found for golden record ${goldenRecordId}`);
    }
    return v;
  },

  async getDiff(goldenRecordId: string, fromVersion: number, toVersion: number) {
    if (fromVersion >= toVersion) {
      throw new AppError(400, 'fromVersion must be less than toVersion');
    }

    const [from, to] = await Promise.all([
      GoldenRecordVersionsRepository.findByVersion(goldenRecordId, fromVersion),
      GoldenRecordVersionsRepository.findByVersion(goldenRecordId, toVersion),
    ]);

    if (!from) throw new AppError(404, `Version ${fromVersion} not found`);
    if (!to) throw new AppError(404, `Version ${toVersion} not found`);

    return { from, to };
  },
};
