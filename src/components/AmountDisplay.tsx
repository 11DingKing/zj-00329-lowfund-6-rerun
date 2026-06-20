import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { cn, formatAmount } from '../lib/utils';

interface AmountDisplayProps {
  amount: number;
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'gold';
  trend?: 'up' | 'down' | 'none';
  size?: 'sm' | 'lg';
  sublabel?: string;
}

const variantStyles: Record<string, string> = {
  primary: 'bg-white border border-gray-200',
  success: 'bg-white border border-success-200',
  warning: 'bg-white border border-warning-200',
  danger: 'bg-white border border-danger-200',
  gold: 'bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-400 shadow-[0_0_20px_rgba(217,119,6,0.15)]',
};

const textColors: Record<string, string> = {
  primary: 'text-gray-900',
  success: 'text-success-700',
  warning: 'text-warning-700',
  danger: 'text-danger-700',
  gold: 'text-amber-700',
};

export function AmountDisplay({
  amount,
  label,
  variant = 'primary',
  trend = 'none',
  size = 'sm',
  sublabel,
}: AmountDisplayProps) {
  const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;
  const trendColor = trend === 'up'
    ? 'text-success-600'
    : trend === 'down'
      ? 'text-danger-600'
      : 'text-gray-400';

  return (
    <div
      className={cn(
        'rounded-xl p-4 transition-all',
        variantStyles[variant],
        size === 'lg' && 'p-6',
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <span className={cn(
          'font-medium',
          size === 'lg' ? 'text-sm text-gray-600' : 'text-xs text-gray-500',
        )}>
          {label}
        </span>
        <TrendIcon className={cn(
          'w-4 h-4',
          size === 'lg' && 'w-5 h-5',
          trendColor,
        )} />
      </div>
      <div className={cn(
        'font-bold tracking-tight',
        textColors[variant],
        size === 'lg' ? 'text-3xl' : 'text-xl',
      )}>
        {formatAmount(amount)}
      </div>
      {sublabel && (
        <div className={cn(
          'mt-1.5',
          size === 'lg' ? 'text-xs' : 'text-[11px]',
          'text-gray-400',
        )}>
          {sublabel}
        </div>
      )}
    </div>
  );
}
