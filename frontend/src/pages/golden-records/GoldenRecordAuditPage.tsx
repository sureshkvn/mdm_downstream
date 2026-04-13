import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Loader2, AlertCircle } from 'lucide-react';
import { goldenRecordsApi } from '@/api/golden-records';
import { goldenRecordAuditsApi } from '@/api/golden-record-audits';
import { PageHeader } from '@/components/shared/PageHeader';
import { ChangeTypeBadge } from '@/components/shared/ChangeTypeBadge';
import { Pagination } from '@/components/shared/Pagination';
import { SearchBar } from '@/components/shared/SearchBar';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

function ValueDisplay({ value }: { value: unknown }) {
  if (value === null || value === undefined) {
    return <span className="italic text-muted-foreground text-xs">null</span>;
  }
  if (typeof value === 'object') {
    return <pre className="text-xs whitespace-pre-wrap break-all max-w-[200px]">{JSON.stringify(value, null, 2)}</pre>;
  }
  return <span className="text-sm">{String(value)}</span>;
}

export function GoldenRecordAuditPage() {
  const { id } = useParams<{ id: string }>();
  const [fieldPathFilter, setFieldPathFilter] = useState('');
  const [changeTypeFilter, setChangeTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const debouncedFieldPath = useDebounce(fieldPathFilter, 300);

  const { data: record } = useQuery({
    queryKey: ['golden-record', id],
    queryFn: () => goldenRecordsApi.getById(id!),
    enabled: !!id,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['golden-record-audit', id, { fieldPath: debouncedFieldPath, changeType: changeTypeFilter, page }],
    queryFn: () =>
      goldenRecordAuditsApi.list(id!, {
        fieldPath: debouncedFieldPath || undefined,
        changeType: (changeTypeFilter as 'ADDED' | 'REMOVED' | 'CHANGED') || undefined,
        page,
        limit: 50,
      }),
    enabled: !!id,
  });

  const title = record ? `Audit Trail — ${record.dealershipLegalName}` : 'Audit Trail';

  return (
    <div>
      <PageHeader
        title={title}
        description="Complete field-level change history for this golden record"
        breadcrumbs={[
          { label: 'Golden Records', to: '/golden-records' },
          { label: record?.dealershipLegalName ?? id ?? '', to: `/golden-records/${id}` },
          { label: 'Audit Trail' },
        ]}
      />

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <SearchBar
          value={fieldPathFilter}
          onChange={(v) => { setFieldPathFilter(v); setPage(1); }}
          placeholder="Filter by field path (e.g. dealership.primary_phone)"
          className="flex-1"
        />
        <Select
          value={changeTypeFilter}
          onChange={(e) => { setChangeTypeFilter(e.target.value); setPage(1); }}
          className="w-40"
        >
          <option value="">All Types</option>
          <option value="ADDED">Added</option>
          <option value="CHANGED">Changed</option>
          <option value="REMOVED">Removed</option>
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
          <span>{(error as Error).message}</span>
        </div>
      )}

      {data && (
        <>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Version</TableHead>
                  <TableHead>Field Path</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>Old Value</TableHead>
                  <TableHead>New Value</TableHead>
                  <TableHead>Run ID</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                      No audit records found.
                    </TableCell>
                  </TableRow>
                )}
                {data.data.map((audit) => (
                  <TableRow key={audit.id}>
                    <TableCell>
                      <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">v{audit.version}</span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground max-w-[200px] break-all">
                      {audit.fieldPath}
                    </TableCell>
                    <TableCell>
                      <ChangeTypeBadge type={audit.changeType} />
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      {audit.changeType !== 'ADDED' && (
                        <div className="bg-red-50 px-2 py-1 rounded text-red-900">
                          <ValueDisplay value={audit.oldValue} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      {audit.changeType !== 'REMOVED' && (
                        <div className="bg-green-50 px-2 py-1 rounded text-green-900">
                          <ValueDisplay value={audit.newValue} />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground/60 max-w-[120px] truncate">
                      {audit.processingRunId ?? '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(audit.createdAt)}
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
