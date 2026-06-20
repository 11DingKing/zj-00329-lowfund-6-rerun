import { useEffect, useMemo } from 'react';
import { useFundStore } from '../../store/useFundStore';
import { FundPoolDashboard } from '../../components/FundPoolDashboard';
import { DataTable } from '../../components/DataTable';
import { cn, formatAmount, formatDate } from '../../lib/utils';
import type { FundApplication, Disbursement } from '../../../shared/types';
import { Building2, TrendingUp, FileCheck, Wallet } from 'lucide-react';

interface ApprovedRow {
  id: string;
  enterpriseName: string;
  approvedAmount: number;
  pct: number;
  status: string;
}

interface DisbursementRow {
  id: string;
  enterpriseName: string;
  milestoneName: string;
  amount: number;
  transactionId: string;
  arrivedAt: string;
}

export default function FundPool() {
  const { fetchApplications, fetchFundPool, applications, fundPool } = useFundStore();

  useEffect(() => {
    fetchApplications();
    fetchFundPool();
  }, [fetchApplications, fetchFundPool]);

  const approvedRows = useMemo<ApprovedRow[]>(() => {
    const list: ApprovedRow[] = [];
    applications.forEach((app) => {
      if (app.approvedAmount) {
        list.push({
          id: app.id,
          enterpriseName: app.enterpriseName,
          approvedAmount: app.approvedAmount,
          pct:
            fundPool?.totalAmount && fundPool.totalAmount > 0
              ? (app.approvedAmount / fundPool.totalAmount) * 100
              : 0,
          status: app.status,
        });
      }
    });
    return list.sort((a, b) => b.approvedAmount - a.approvedAmount);
  }, [applications, fundPool]);

  const disbursementRows = useMemo<DisbursementRow[]>(() => {
    const list: DisbursementRow[] = [];
    applications.forEach((app) => {
      if (!app.disbursements || !app.milestones) return;
      const milestoneMap: Record<string, string> = {};
      app.milestones.forEach((m) => {
        milestoneMap[m.id] = m.name;
      });
      app.disbursements.forEach((d) => {
        if (d.status === '已到账') {
          list.push({
            id: d.id,
            enterpriseName: app.enterpriseName,
            milestoneName: milestoneMap[d.milestoneId] ?? '里程碑',
            amount: d.amount,
            transactionId: d.transactionId ?? '-',
            arrivedAt: d.arrivedAt ?? d.disbursedAt ?? d.requestedAt,
          });
        }
      });
    });
    return list.sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt));
  }, [applications]);

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let newApprovedCount = 0;
    let newApprovedAmount = 0;
    let newDisbursedAmount = 0;

    applications.forEach((app) => {
      if (app.approvedAmount) {
        const approveRecord = app.reviewRecords.find((r) => r.stepName === '立项审批' && r.result === '通过');
        if (approveRecord) {
          const d = new Date(approveRecord.reviewedAt);
          if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            newApprovedCount++;
            newApprovedAmount += app.approvedAmount;
          }
        }
      }
      app.disbursements?.forEach((d) => {
        if (d.arrivedAt && d.status === '已到账') {
          const date = new Date(d.arrivedAt);
          if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
            newDisbursedAmount += d.amount;
          }
        }
      });
    });

    return { newApprovedCount, newApprovedAmount, newDisbursedAmount };
  }, [applications]);

  const approvedColumns = [
    {
      key: 'enterpriseName',
      title: '项目名称 / 企业',
      render: (row: ApprovedRow) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4 h-4 text-primary-600" />
          </div>
          <span className="font-medium text-gray-900">{row.enterpriseName}</span>
        </div>
      ),
    },
    {
      key: 'enterprise',
      title: '企业',
      render: (row: ApprovedRow) => (
        <span className="text-sm text-gray-600">{row.enterpriseName}</span>
      ),
    },
    {
      key: 'approvedAmount',
      title: '核定额',
      render: (row: ApprovedRow) => (
        <span className="font-semibold text-amber-700">{formatAmount(row.approvedAmount)}</span>
      ),
    },
    {
      key: 'pct',
      title: '占总额比例',
      render: (row: ApprovedRow) => (
        <div className="flex items-center gap-2">
          <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${Math.min(row.pct, 100)}%` }}
            />
          </div>
          <span className="text-xs font-medium text-gray-600 w-12 text-right">
            {row.pct.toFixed(1)}%
          </span>
        </div>
      ),
    },
  ];

  const disbursementColumns = [
    {
      key: 'enterpriseName',
      title: '项目名称',
      render: (row: DisbursementRow) => (
        <span className="font-medium text-gray-900">{row.enterpriseName}</span>
      ),
    },
    {
      key: 'milestoneName',
      title: '所属里程碑',
      render: (row: DisbursementRow) => (
        <span className="text-sm text-gray-600">{row.milestoneName}</span>
      ),
    },
    {
      key: 'amount',
      title: '金额',
      render: (row: DisbursementRow) => (
        <span className="font-semibold text-success-700">{formatAmount(row.amount)}</span>
      ),
    },
    {
      key: 'transactionId',
      title: '流水号',
      render: (row: DisbursementRow) => (
        <span className="text-xs font-mono text-gray-600">{row.transactionId}</span>
      ),
    },
    {
      key: 'arrivedAt',
      title: '到账日期',
      render: (row: DisbursementRow) => (
        <span className="text-sm text-gray-600">{formatDate(row.arrivedAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {fundPool && (
        <div className="rounded-2xl border-2 border-accent/40 shadow-[0_0_30px_rgba(217,119,6,0.1)] overflow-hidden card-glow">
          <FundPoolDashboard fundPool={fundPool} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">立项占用明细</h3>
                <p className="text-xs text-gray-400">
                  共 {approvedRows.length} 个已立项项目
                </p>
              </div>
            </div>
          </div>
          <div className="max-h-[480px] overflow-auto -mx-2 px-2">
            <div className="space-y-2">
              {approvedRows.length === 0 ? (
                <div className="text-center py-12 text-sm text-gray-400">暂无立项项目</div>
              ) : (
                approvedRows.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {row.enterpriseName}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full"
                            style={{ width: `${Math.min(row.pct, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {row.pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-amber-700">
                        {formatAmount(row.approvedAmount)}
                      </div>
                      <div className="text-xs text-gray-400">{row.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-success-50 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-success-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">已拨付明细</h3>
                <p className="text-xs text-gray-400">共 {disbursementRows.length} 笔到账记录</p>
              </div>
            </div>
          </div>
          <div className="max-h-[480px] overflow-auto -mx-2 px-2">
            <div className="space-y-2">
              {disbursementRows.length === 0 ? (
                <div className="text-center py-12 text-sm text-gray-400">暂无拨款记录</div>
              ) : (
                disbursementRows.map((row) => (
                  <div
                    key={row.id}
                    className="p-3 rounded-xl bg-success-50/50 border border-success-100 hover:bg-success-50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="font-medium text-gray-900">{row.enterpriseName}</div>
                      <div className="font-bold text-success-700">
                        {formatAmount(row.amount)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="text-success-700 bg-success-100 px-2 py-0.5 rounded-full font-medium">
                          {row.milestoneName}
                        </span>
                        <span className="text-gray-400">{formatDate(row.arrivedAt)}</span>
                      </div>
                      <span className="font-mono text-gray-500 truncate max-w-[160px]">
                        {row.transactionId}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          'rounded-xl p-6 border-2',
          monthlyStats.newApprovedCount > 0
            ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300'
            : 'bg-gray-50 border-gray-200',
        )}
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp
            className={cn(
              'w-5 h-5',
              monthlyStats.newApprovedCount > 0 ? 'text-amber-600' : 'text-gray-400',
            )}
          />
          <h3 className="font-bold text-gray-900">本月趋势提示</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">本月新增立项</div>
            <div className="text-3xl font-black text-gray-900">
              {monthlyStats.newApprovedCount}
              <span className="text-base font-normal text-gray-400 ml-1">项</span>
            </div>
          </div>
          <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">新增预计占用</div>
            <div className="text-3xl font-black text-amber-700">
              {formatAmount(monthlyStats.newApprovedAmount)}
            </div>
          </div>
          <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="text-sm text-gray-500 mb-1">本月实际拨付</div>
            <div className="text-3xl font-black text-success-700">
              {formatAmount(monthlyStats.newDisbursedAmount)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
