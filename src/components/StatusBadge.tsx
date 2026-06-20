import { cn, getStatusColor } from '../lib/utils';
import type { ApplicationStatus } from '../../shared/types';

interface StatusBadgeProps {
  status: ApplicationStatus | string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = size === 'sm'
    ? 'px-2 py-0.5 text-xs'
    : 'px-3 py-1 text-sm';

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border',
        getStatusColor(status as ApplicationStatus),
        sizeClasses,
      )}
    >
      {status}
    </span>
  );
}
