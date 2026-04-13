import { apiClient, PagedResult, SingleResult } from '../lib/api-client';
import { GoldenRecord, GoldenRecordSummary, GoldenRecordStats } from '../types';

export interface GoldenRecordFilters {
  page?: number;
  limit?: number;
  search?: string;
  recordStatus?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  dealerGroupName?: string;
  sourceDealerGroupId?: string;
}

export const goldenRecordsApi = {
  list: (filters: GoldenRecordFilters = {}) =>
    apiClient
      .get<PagedResult<GoldenRecordSummary>>('/golden-records', { params: filters })
      .then((r) => r.data),

  getById: (id: string) =>
    apiClient
      .get<SingleResult<GoldenRecord>>(`/golden-records/${id}`)
      .then((r) => r.data.data),

  getBySourceDealershipId: (sourceDealershipId: string) =>
    apiClient
      .get<SingleResult<GoldenRecord>>(`/golden-records/by-source/${sourceDealershipId}`)
      .then((r) => r.data.data),

  getStats: () =>
    apiClient
      .get<SingleResult<GoldenRecordStats>>('/golden-records/stats')
      .then((r) => r.data.data),
};
