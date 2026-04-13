import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { goldenRecordsApi } from '@/api/golden-records';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchBar } from '@/components/shared/SearchBar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Pagination } from '@/components/shared/Pagination';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

export function GoldenRecordsListPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error } = useQuery({
    queryKey: ['golden-records', { search: debouncedSearch, status: statusFilter, page }],
    queryFn: () =>
      goldenRecordsApi.list({
        search: debouncedSearch || undefined,
        recordStatus: (statusFilter as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED') || undefined,
        page,
        limit: 20,
      }),
  });

  const { data: stats } = useQuery({
    queryKey: ['golden-records-stats'],
    queryFn: goldenRecordsApi.getStats,
  });

  return (
    <div>
      <PageHeader
        title="Golden Records"
        description="Master dealership records processed by mdm_gold"
      />

      {/* Stats strip */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="text-3xl font-bold mt-1">{stats.total.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Active Records</p>
              <p className="text-3xl font-bold mt-1 text-green-700">{stats.active.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Changed (last 24h)</p>
              <p className="text-3xl font-bold mt-1 text-yellow-700">{stats.changedLast24h.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search by dealership or group name..."
          className="flex-1"
        />
        <Select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-44"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </div>

      {/* Table */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive py-8">
          <AlertCircle className="h-5 w-5" />
          <span>Failed to load golden records: {(error as Error).message}</span>
        </div>
      )}

      {data && (
        <>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dealership</TableHead>
                  <TableHead>Dealer Group</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Changed</TableHead>
                  <TableHead>Last Processed</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                      No golden records found.
                    </TableCell>
                  </TableRow>
                )}
                {data.data.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      <Link
                        to={`/golden-records/${record.id}`}
                        className="hover:text-primary transition-colors"
                      >
                        {record.dealershipLegalName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {record.dealerGroupName ?? <span className="italic text-xs">Independent</span>}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                        v{record.currentVersion}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={record.recordStatus} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(record.lastChangedAt)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(record.lastProcessedAt)}
                    </TableCell>
                    <TableCell>
                      <Link to={`/golden-records/${record.id}`}>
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
