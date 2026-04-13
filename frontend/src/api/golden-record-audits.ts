import { apiClient, PagedResult } from '../lib/api-client';
import { GoldenRecordAudit } from '../types';

export interface AuditFilters {
  page?: number;
  limit?: number;
  fieldPath?: string;
  changeType?: 'ADDED' | 'REMOVED' | 'CHANGED';
  version?: number;
  fromDate?: string;
  toDate?: string;
}

export const goldenRecordAuditsApi = {
  list: (goldenRecordId: string, filters: AuditFilters = {}) =>
    apiClient
      .get<PagedResult<GoldenRecordAudit>>(`/golden-records/${goldenRecordId}/audit`, {
        params: filters,
      })
      .then((r) => r.data),

  listForVersion: (goldenRecordId: string, version: number) =>
    apiClient
      .get<{ success: boolean; data: GoldenRecordAudit[] }>(
        `/golden-records/${goldenRecordId}/audit/versions/${version}`,
      )
      .then((r) => r.data.data),
};
