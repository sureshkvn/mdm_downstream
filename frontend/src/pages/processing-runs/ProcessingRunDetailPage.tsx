import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { processingRunsApi } from '@/api/processing-runs';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Pagination } from '@/components/shared/Pagination';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${color ?? ''}`}>{value.toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}

export function ProcessingRunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);

  const { data: run, isLoading, error } = useQuery({
    queryKey: ['processing-run', id],
    queryFn: () => processingRunsApi.getById(id!),
    enabled: !!id,
  });

  const { data: affected, isLoading: affectedLoading } = useQuery({
    queryKey: ['processing-run-affected', id, page],
    queryFn: () => processingRunsApi.getAffectedRecords(id!, page, 20),
    enabled: !!id && !!run && (run.totalCreated + run.totalUpdated > 0),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !run) {
    return (
      <div className="flex items-center gap-2 text-destructive py-8">
        <AlertCircle className="h-5 w-5" />
        <span>{(error as Error)?.message ?? 'Processing run not found'}</span>
      </div>
    );
  }

  const durationMs = run.completedAt
    ? new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()
    : null;
  const durationSecs = durationMs !== null ? Math.round(durationMs / 1000) : null;

  return (
    <div>
      <PageHeader
        title={`Run ${run.id.slice(0, 8)}…`}
        description={`Triggered by: ${run.triggeredBy}`}
        breadcrumbs={[
          { label: 'Processing Runs', to: '/processing-runs' },
          { label: `Run ${run.id.slice(0, 8)}` },
        ]}
      />

      {/* Meta strip */}
      <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
        <StatusBadge status={run.status} />
        <span>Started: {formatDate(run.startedAt)}</span>
        {run.completedAt && <span>Completed: {formatDate(run.completedAt)}</span>}
        {durationSecs !== null && (
          <span>Duration: {durationSecs < 60 ? `${durationSecs}s` : `${Math.round(durationSecs / 60)}m ${durationSecs % 60}s`}</span>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Processed" value={run.totalProcessed} />
        <StatCard label="Created" value={run.totalCreated} color="text-green-700" />
        <StatCard label="Updated" value={run.totalUpdated} color="text-yellow-700" />
        <StatCard label="Unchanged" value={run.totalUnchanged} color="text-muted-foreground" />
        <StatCard label="Errors" value={run.totalErrors} color="text-red-600" />
      </div>

      {/* Error details */}
      {run.errorDetails && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-sm text-red-800">Error Details</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs text-red-900 whitespace-pre-wrap break-all">
              {JSON.stringify(run.errorDetails, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Affected records */}
      {(run.totalCreated + run.totalUpdated > 0) && (
        <>
          <h2 className="text-lg font-semibold mb-3">Affected Records</h2>
          {affectedLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}
          {affected && (
            <>
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dealership</TableHead>
                      <TableHead>Dealer Group</TableHead>
                      <TableHead>Version</TableHead>
                      <TableHead>Processed At</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {affected.data.map((item) => (
                      <TableRow key={item.goldenRecordId}>
                        <TableCell className="font-medium">
                          {item.goldenRecord.dealershipLegalName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.goldenRecord.dealerGroupName ?? <span className="italic text-xs">Independent</span>}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">v{item.version}</span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Link to={`/golden-records/${item.goldenRecordId}`}>
                            <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
              <Pagination pagination={affected.pagination} onPageChange={setPage} />
            </>
          )}
        </>
      )}
    </div>
  );
}
