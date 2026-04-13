import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: 'Active', className: 'bg-green-100 text-green-800 border-green-200' },
  INACTIVE: { label: 'Inactive', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  ARCHIVED: { label: 'Archived', className: 'bg-gray-100 text-gray-600 border-gray-200' },
  COMPLETED: { label: 'Completed', className: 'bg-green-100 text-green-800 border-green-200' },
  RUNNING: { label: 'Running', className: 'bg-blue-100 text-blue-800 border-blue-200 animate-pulse' },
  FAILED: { label: 'Failed', className: 'bg-red-100 text-red-800 border-red-200' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' };
  return (
    <Badge variant="outline" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
