import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { GoldenRecordsListPage } from '@/pages/golden-records/GoldenRecordsListPage';
import { GoldenRecordDetailPage } from '@/pages/golden-records/GoldenRecordDetailPage';
import { GoldenRecordAuditPage } from '@/pages/golden-records/GoldenRecordAuditPage';
import { ProcessingRunsListPage } from '@/pages/processing-runs/ProcessingRunsListPage';
import { ProcessingRunDetailPage } from '@/pages/processing-runs/ProcessingRunDetailPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="/golden-records" replace />} />

        {/* Golden Records */}
        <Route path="/golden-records" element={<GoldenRecordsListPage />} />
        <Route path="/golden-records/:id" element={<GoldenRecordDetailPage />} />
        <Route path="/golden-records/:id/audit" element={<GoldenRecordAuditPage />} />

        {/* Processing Runs */}
        <Route path="/processing-runs" element={<ProcessingRunsListPage />} />
        <Route path="/processing-runs/:id" element={<ProcessingRunDetailPage />} />
      </Route>
    </Routes>
  );
}
