import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { processingRunsApi } from '@/api/processing-runs';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Pagination } from '@/components/shared/Pagination';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';

function DurationCell({ start, end }: { start: string; end: string | null }) {
  if (!end) return <span className="text-muted-foreground text-sm">—</span>;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const secs = Math.round(ms / 1000);
  return <span className="text-sm">{secs < 60 ? `${secs}s` : `${Math.round(secs / 60)}m ${secs % 60}s`}</span>;
}

export function ProcessingRunsListPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['processing-runs', { status: statusFilter, page }],
    queryFn: () =>
      processingRunsApi.list({
        status: (statusFilter as 'RUNNING' | 'COMPLETED' | 'FAILED') || undefined,
        page,
        limit: 20,
      }),
  });

  return (
    <div>
      <PageHeader
        title="Processing Runs"
        description="mdm_gold micro-batch execution history"
      />

      {/* Filter */}
      <div className="flex gap-3 mb-4">
        <Select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-44"
        >
          <option value="">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="RUNNING">Running</option>
          <option value="FAILED">Failed</option>
        </Select>
      </div>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive py-8">
          <AlertCircle className="h-5 w-5" />
          <span>Failed to load runs: {(error as Error).message}</span>
        </div>
      )}

      {data && (
        <>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Started</TableHead>
                  <TableHead>Triggered By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Processed</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                  <TableHead className="text-right">Updated</TableHead>
                  <TableHead className="text-right">Unchanged</TableHead>
                  <TableHead className="text-right">Errors</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center text-muted-foreground py-12">
                      No processing runs found.
                    </TableCell>
                  </TableRow>
                )}
                {data.data.map((run) => (
                  <TableRow key={run.id}>
                    <TableCell className="text-sm whitespace-nowrap">{formatDate(run.startedAt)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{run.triggeredBy}</TableCell>
                    <TableCell><StatusBadge status={run.status} /></TableCell>
                    <TableCell className="text-right font-mono text-sm">{run.totalProcessed}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-green-700">{run.totalCreated}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-yellow-700">{run.totalUpdated}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-muted-foreground">{run.totalUnchanged}</TableCell>
                    <TableCell className="text-right font-mono text-sm text-red-600">{run.totalErrors}</TableCell>
                    <TableCell>
                      <DurationCell start={run.startedAt} end={run.completedAt} />
                    </TableCell>
                    <TableCell>
                      <Link to={`/processing-runs/${run.id}`}>
                        <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Pagination pagination={data.pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
