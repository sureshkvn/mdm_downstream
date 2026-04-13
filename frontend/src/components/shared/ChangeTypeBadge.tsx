import { cn } from '@/lib/utils';
import type { ChangeType } from '@/types';

interface ChangeTypeBadgeProps {
  type: ChangeType;
  className?: string;
}

const config: Record<ChangeType, { label: string; className: string }> = {
  ADDED: { label: 'Added', className: 'bg-green-100 text-green-800 border border-green-200' },
  REMOVED: { label: 'Removed', className: 'bg-red-100 text-red-800 border border-red-200' },
  CHANGED: { label: 'Changed', className: 'bg-yellow-100 text-yellow-800 border border-yellow-200' },
};

export function ChangeTypeBadge({ type, className }: ChangeTypeBadgeProps) {
  const c = config[type] ?? { label: type, className: 'bg-gray-100 text-gray-600' };
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', c.className, className)}>
      {c.label}
    </span>
  );
}
