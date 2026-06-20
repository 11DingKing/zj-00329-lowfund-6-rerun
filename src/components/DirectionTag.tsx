import { Microscope, FlaskConical, Factory } from 'lucide-react';
import { cn, getDirectionIcon } from '../lib/utils';
import type { InvestmentDirection } from '../../shared/types';

interface DirectionTagProps {
  directions: InvestmentDirection[];
}

const colorMap: Record<InvestmentDirection, string> = {
  检测能力建设: 'bg-blue-50 text-blue-700 border-blue-200',
  关键技术攻关: 'bg-purple-50 text-purple-700 border-purple-200',
  产线扩建: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const iconMap = {
  Microscope,
  Flask2: FlaskConical,
  Factory,
};

export function DirectionTag({ directions }: DirectionTagProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {directions.map((dir) => {
        const Icon = iconMap[getDirectionIcon(dir)];
        return (
          <span
            key={dir}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border',
              colorMap[dir],
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {dir}
          </span>
        );
      })}
    </div>
  );
}
