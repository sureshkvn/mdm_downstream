import { apiClient, PagedResult, SingleResult } from '../lib/api-client';
import { GoldenRecordVersion } from '../types';

export const goldenRecordVersionsApi = {
  list: (goldenRecordId: string, page = 1, limit = 20) =>
    apiClient
      .get<PagedResult<GoldenRecordVersion>>(`/golden-records/${goldenRecordId}/versions`, {
        params: { page, limit },
      })
      .then((r) => r.data),

  getVersion: (goldenRecordId: string, version: number) =>
    apiClient
      .get<SingleResult<GoldenRecordVersion>>(
        `/golden-records/${goldenRecordId}/versions/${version}`,
      )
      .then((r) => r.data.data),

  getDiff: (goldenRecordId: string, from: number, to: number) =>
    apiClient
      .get<SingleResult<{ from: GoldenRecordVersion; to: GoldenRecordVersion }>>(
        `/golden-records/${goldenRecordId}/versions/diff`,
        { params: { from, to } },
      )
      .then((r) => r.data.data),
};
