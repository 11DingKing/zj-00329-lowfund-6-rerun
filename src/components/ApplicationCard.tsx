import { Building2, Calendar, Coins, ChevronRight } from 'lucide-react';
import type { FundApplication } from '../../shared/types';
import { cn, formatAmount, formatDate } from '../lib/utils';
import { StatusBadge } from './StatusBadge';
import { DirectionTag } from './DirectionTag';

interface ApplicationCardProps {
  application: FundApplication;
  onClick?: () => void;
  showActions?: boolean;
}

function getReviewSummary(app: FundApplication) {
  const steps: { label: string; done: boolean }[] = [];
  steps.push({ label: '初审', done: app.currentStep >= 1 });
  steps.push({ label: '专家', done: app.currentStep >= 2 });
  steps.push({ label: '立项', done: app.currentStep >= 3 });
  return steps;
}

export function ApplicationCard({
  application,
  onClick,
  showActions = true,
}: ApplicationCardProps) {
  const summary = getReviewSummary(application);

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white rounded-xl border p-5 transition-all',
        onClick
          ? 'cursor-pointer hover:border-amber-300 hover:shadow-md active:scale-[0.99]'
          : 'border-gray-200',
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <h3 className="font-semibold text-gray-900 truncate">
              {application.enterpriseName}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(application.createdAt)}
          </div>
        </div>
        <StatusBadge status={application.status} size="sm" />
      </div>

      <div className="mb-3">
        <DirectionTag directions={application.directions} />
      </div>

      <div className="flex items-center gap-2 mb-4 p-2.5 bg-gray-50 rounded-lg">
        <Coins className="w-4 h-4 text-amber-500 flex-shrink-0" />
        <span className="text-sm text-gray-600">申请：</span>
        <span className="font-semibold text-gray-900">
          {formatAmount(application.requestedAmount)}
        </span>
        {application.approvedAmount && (
          <>
            <span className="text-gray-300 mx-1">→</span>
            <span className="text-sm text-gray-600">核定：</span>
            <span className="font-semibold text-amber-600">
              {formatAmount(application.approvedAmount)}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {summary.map((s, i) => (
            <div key={i} className="flex items-center">
              <span
                className={cn(
                  'px-2 py-0.5 text-xs font-medium rounded',
                  s.done
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-500',
                )}
              >
                {s.label}
                {s.done && '✓'}
              </span>
              {i < summary.length - 1 && (
                <span className="mx-0.5 text-gray-300">/</span>
              )}
            </div>
          ))}
        </div>
        {showActions && onClick && (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        )}
      </div>
    </div>
  );
}
