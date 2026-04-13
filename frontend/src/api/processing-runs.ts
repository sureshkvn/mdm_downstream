import { apiClient, PagedResult, SingleResult } from '../lib/api-client';
import { ProcessingRun, AffectedRecord } from '../types';

export interface ProcessingRunFilters {
  page?: number;
  limit?: number;
  status?: 'RUNNING' | 'COMPLETED' | 'FAILED';
  triggeredBy?: string;
  fromDate?: string;
  toDate?: string;
}

export const processingRunsApi = {
  list: (filters: ProcessingRunFilters = {}) =>
    apiClient
      .get<PagedResult<ProcessingRun>>('/processing-runs', { params: filters })
      .then((r) => r.data),

  getLatest: () =>
    apiClient
      .get<SingleResult<ProcessingRun | null>>('/processing-runs/latest')
      .then((r) => r.data.data),

  getById: (id: string) =>
    apiClient
      .get<SingleResult<ProcessingRun>>(`/processing-runs/${id}`)
      .then((r) => r.data.data),

  getAffectedRecords: (id: string, page = 1, limit = 20) =>
    apiClient
      .get<PagedResult<AffectedRecord>>(`/processing-runs/${id}/affected-records`, {
        params: { page, limit },
      })
      .then((r) => r.data),
};
