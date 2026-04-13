import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { goldenRecordVersionsApi } from '@/api/golden-record-versions';
import { goldenRecordAuditsApi } from '@/api/golden-record-audits';
import { ChangeTypeBadge } from './ChangeTypeBadge';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import type { GoldenRecordVersion, GoldenRecordAudit } from '@/types';

interface DiffViewerProps {
  goldenRecordId: string;
  currentVersion: number;
}

function ValueCell({ value, className }: { value: unknown; className?: string }) {
  const display = value === null || value === undefined ? (
    <span className="italic text-muted-foreground text-xs">null</span>
  ) : typeof value === 'object' ? (
    <pre className="text-xs whitespace-pre-wrap break-all">{JSON.stringify(value, null, 2)}</pre>
  ) : (
    <span className="text-sm">{String(value)}</span>
  );
  return <div className={`px-3 py-2 rounded min-h-[2rem] flex items-start ${className}`}>{display}</div>;
}

function DiffRow({ audit }: { audit: GoldenRecordAudit }) {
  const bg =
    audit.changeType === 'ADDED'
      ? 'bg-green-50'
      : audit.changeType === 'REMOVED'
        ? 'bg-red-50'
        : 'bg-yellow-50';

  return (
    <tr className={`border-b ${bg}`}>
      <td className="p-3 text-xs font-mono text-muted-foreground align-top max-w-[200px] break-all">
        {audit.fieldPath}
      </td>
      <td className="p-2 align-top">
        <ChangeTypeBadge type={audit.changeType} />
      </td>
      <td className="p-2 align-top w-[35%]">
        {audit.changeType !== 'ADDED' && (
          <ValueCell value={audit.oldValue} className="bg-red-100/60 text-red-900" />
        )}
      </td>
      <td className="p-2 align-top text-muted-foreground">
        {audit.changeType === 'CHANGED' && <ArrowRight className="h-4 w-4 mt-2 mx-auto" />}
      </td>
      <td className="p-2 align-top w-[35%]">
        {audit.changeType !== 'REMOVED' && (
          <ValueCell value={audit.newValue} className="bg-green-100/60 text-green-900" />
        )}
      </td>
    </tr>
  );
}

export function DiffViewer({ goldenRecordId, currentVersion }: DiffViewerProps) {
  const [fromVersion, setFromVersion] = useState<number>(Math.max(1, currentVersion - 1));
  const [toVersion, setToVersion] = useState<number>(currentVersion);
  const [applied, setApplied] = useState({ from: Math.max(1, currentVersion - 1), to: currentVersion });

  const { data: versionsData, isLoading: versionsLoading } = useQuery({
    queryKey: ['golden-record-versions', goldenRecordId],
    queryFn: () => goldenRecordVersionsApi.list(goldenRecordId, 1, 100),
  });

  const { data: audits, isLoading: auditLoading, error } = useQuery({
    queryKey: ['version-audits', goldenRecordId, applied.to],
    queryFn: () => goldenRecordAuditsApi.listForVersion(goldenRecordId, applied.to),
    enabled: applied.from !== applied.to,
  });

  const versions = versionsData?.data ?? [];

  if (currentVersion === 0) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">No versions recorded yet for this golden record.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Version selector */}
      <div className="flex items-center gap-3 p-4 bg-muted/40 rounded-lg">
        <span className="text-sm font-medium text-muted-foreground">Compare</span>
        <Select
          value={String(fromVersion)}
          onChange={(e) => setFromVersion(Number(e.target.value))}
          className="w-40"
          disabled={versionsLoading}
        >
          {versions.map((v) => (
            <option key={v.version} value={v.version}>
              v{v.version} — {formatDate(v.createdAt)}
            </option>
          ))}
        </Select>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <Select
          value={String(toVersion)}
          onChange={(e) => setToVersion(Number(e.target.value))}
          className="w-40"
          disabled={versionsLoading}
        >
          {versions.map((v) => (
            <option key={v.version} value={v.version}>
              v{v.version} — {formatDate(v.createdAt)}
            </option>
          ))}
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setApplied({ from: fromVersion, to: toVersion })}
          disabled={fromVersion === toVersion}
        >
          Compare
        </Button>
        {fromVersion === toVersion && (
          <span className="text-xs text-muted-foreground">Select two different versions</span>
        )}
      </div>

      {/* Diff table */}
      {auditLoading && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm p-4 bg-destructive/5 rounded-lg">
          <AlertCircle className="h-4 w-4" />
          Failed to load diff. {(error as Error).message}
        </div>
      )}

      {!auditLoading && !error && audits && (
        <>
          {audits.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No changes recorded between these versions.
            </div>
          ) : (
            <div className="rounded-lg border overflow-hidden">
              <div className="px-4 py-2 bg-muted border-b text-sm font-medium">
                {audits.length} field change{audits.length !== 1 ? 's' : ''} in v{applied.to}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Field Path</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Type</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Old Value</th>
                      <th className="p-3 w-8" />
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">New Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audits.map((audit) => (
                      <DiffRow key={audit.id} audit={audit} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
