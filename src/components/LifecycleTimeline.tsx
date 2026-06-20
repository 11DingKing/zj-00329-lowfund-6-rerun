import { X, Check } from 'lucide-react';
import type { FundApplication } from '../../shared/types';
import { cn, formatDate } from '../lib/utils';

interface LifecycleTimelineProps {
  application: FundApplication;
}

const MAIN_STAGES = [
  { step: 0, name: '待初审', key: '初审' },
  { step: 1, name: '评审中', key: '专家评审' },
  { step: 2, name: '已立项', key: '立项审批' },
  { step: 3, name: '拨付中', key: '里程碑审核' },
  { step: 4, name: '已结题', key: '结题' },
] as const;

export function LifecycleTimeline({ application }: LifecycleTimelineProps) {
  const isRejected = application.status === '已驳回';
  const currentStep = application.currentStep;

  const findReviewTime = (stepName: string) => {
    const record = application.reviewRecords.find((r) => r.stepName === stepName);
    return record ? formatDate(record.reviewedAt) : null;
  };

  return (
    <div className="p-4">
      <div className="relative">
        <div className="flex items-start justify-between">
          {MAIN_STAGES.map((stage, idx) => {
            const isActive = currentStep >= stage.step;
            const isCurrent = currentStep === stage.step && !isRejected;
            const reviewTime = findReviewTime(stage.key);

            return (
              <div
                key={stage.step}
                className={cn(
                  'flex flex-col items-center relative flex-1',
                  idx < MAIN_STAGES.length - 1 && 'after:absolute after:top-4 after:left-1/2 after:w-full after:h-0.5 after:-translate-y-1/2 z-0',
                  isActive && idx < MAIN_STAGES.length - 1
                    ? 'after:bg-amber-400'
                    : 'after:bg-gray-200',
                )}
              >
                <div
                  className={cn(
                    'relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    isCurrent && !isRejected
                      ? 'bg-amber-500 text-white shadow-[0_0_0_4px_rgba(245,158,11,0.2),0_0_16px_rgba(245,158,11,0.5)] scale-110'
                      : isActive && !isRejected
                        ? 'bg-amber-400 text-white'
                        : 'bg-gray-200 text-gray-500',
                    isRejected && stage.step >= currentStep && 'bg-gray-200 text-gray-500',
                    isRejected && stage.step < currentStep && 'bg-danger-400 text-white',
                  )}
                >
                  {isActive && !isRejected && stage.step < currentStep ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    stage.step + 1
                  )}
                </div>
                <div
                  className={cn(
                    'mt-2 text-xs font-medium text-center z-10 px-1',
                    isActive && !isRejected ? 'text-gray-900' : 'text-gray-400',
                    isRejected && stage.step < currentStep && 'text-danger-600',
                  )}
                >
                  {stage.name}
                </div>
                <div
                  className={cn(
                    'mt-1 text-[10px] text-center',
                    reviewTime ? 'text-gray-500' : 'text-gray-300',
                  )}
                >
                  {reviewTime || '—'}
                </div>
              </div>
            );
          })}
        </div>

        {isRejected && (
          <div className="mt-6 flex justify-center">
            <div className="flex items-center gap-2 px-4 py-2 bg-danger-50 border border-danger-200 rounded-lg">
              <div className="w-6 h-6 rounded-full bg-danger-500 text-white flex items-center justify-center">
                <X className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-danger-700">已驳回</div>
                {application.rejectionReason && (
                  <div className="text-xs text-danger-600 mt-0.5">
                    {application.rejectionReason}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
