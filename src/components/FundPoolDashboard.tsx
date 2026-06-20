import type { FundPool } from '../../shared/types';
import { AmountDisplay } from './AmountDisplay';
import { cn, formatAmount } from '../lib/utils';

interface FundPoolDashboardProps {
  fundPool: FundPool & { availableAmount: number; remainingReserve: number };
}

export function FundPoolDashboard({ fundPool }: FundPoolDashboardProps) {
  const { totalAmount, committedAmount, disbursedAmount, availableAmount } = fundPool;

  const committedPct = totalAmount > 0 ? (committedAmount / totalAmount) * 100 : 0;
  const disbursedPct = totalAmount > 0 ? (disbursedAmount / totalAmount) * 100 : 0;
  const availablePct = totalAmount > 0 ? (availableAmount / totalAmount) * 100 : 0;

  const conicStyle = {
    background: `conic-gradient(
      #f59e0b 0% ${disbursedPct}%,
      #eab308 ${disbursedPct}% ${disbursedPct + (committedPct - disbursedPct)}%,
      #d97706 ${disbursedPct + (committedPct - disbursedPct)}% ${committedPct}%,
      #fbbf24 ${committedPct}% 100%
    )`,
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">基金池总览</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            总额度：<span className="font-semibold text-gray-700">{formatAmount(totalAmount)}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <AmountDisplay
          amount={committedAmount}
          label="已立项占用"
          variant="warning"
          size="sm"
        />
        <AmountDisplay
          amount={disbursedAmount}
          label="已拨付金额"
          variant="success"
          size="sm"
        />
        <AmountDisplay
          amount={availableAmount}
          label="剩余可用额度"
          variant="gold"
          trend="up"
          size="lg"
        />
      </div>

      <div className="flex items-center gap-8 justify-center">
        <div className="relative w-40 h-40 flex-shrink-0">
          <div
            className={cn(
              'w-full h-full rounded-full',
              'shadow-lg',
            )}
            style={conicStyle}
          />
          <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center shadow-inner">
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">使用率</div>
              <div className="text-2xl font-bold text-amber-600">
                {committedPct.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#f59e0b]" />
            <span className="text-gray-600">已拨付</span>
            <span className="ml-auto font-semibold text-gray-900">{disbursedPct.toFixed(1)}%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#eab308]" />
            <span className="text-gray-600">立项待拨付</span>
            <span className="ml-auto font-semibold text-gray-900">
              {(committedPct - disbursedPct).toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#fbbf24]" />
            <span className="text-gray-600">剩余可用</span>
            <span className="ml-auto font-semibold text-gray-900">{availablePct.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
