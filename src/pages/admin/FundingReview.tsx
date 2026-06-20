import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { DirectionTag } from '../../components/DirectionTag';
import { cn, formatAmount, formatDate } from '../../lib/utils';
import type { Milestone, Disbursement, MilestoneStatus } from '../../../shared/types';
import {
  Building2,
  Coins,
  ArrowLeft,
  Check,
  X,
  CreditCard,
  FileText,
  Eye,
} from 'lucide-react';

const MILESTONE_STATUS_COLORS: Record<MilestoneStatus, string> = {
  待启动: 'bg-gray-100 text-gray-600 border-gray-200',
  待审核: 'bg-warning-50 text-warning-700 border-warning-200',
  审核通过: 'bg-primary-50 text-primary-700 border-primary-200',
  已拨款: 'bg-success-50 text-success-700 border-success-200',
  已驳回: 'bg-danger-50 text-danger-700 border-danger-200',
};

function MilestoneStatusBadge({ status }: { status: MilestoneStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border',
        MILESTONE_STATUS_COLORS[status],
      )}
    >
      {status}
    </span>
  );
}

export default function FundingReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    fetchApplicationById,
    reviewMilestone,
    releaseFund,
    applications,
    loading,
  } = useFundStore();
  const [rejectModal, setRejectModal] = useState<{ milestoneId: string; reason: string } | null>(
    null,
  );
  const [detailModal, setDetailModal] = useState<{
    milestone: Milestone;
    disbursement?: Disbursement;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const application = applications.find((a) => a.id === id) || null;

  useEffect(() => {
    if (id) fetchApplicationById(id);
  }, [id, fetchApplicationById]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const disbursementMap = useMemo(() => {
    const map: Record<string, Disbursement> = {};
    application?.disbursements?.forEach((d) => {
      map[d.milestoneId] = d;
    });
    return map;
  }, [application]);

  const progress = useMemo(() => {
    const milestones = application?.milestones ?? [];
    const total = milestones.length;
    const funded = milestones.filter((m) => m.status === '已拨款').length;
    const fundedAmount = milestones
      .filter((m) => m.status === '已拨款')
      .reduce((sum, m) => sum + m.amount, 0);
    const approvedAmount = application?.approvedAmount ?? 0;
    const pct = approvedAmount > 0 ? (fundedAmount / approvedAmount) * 100 : 0;
    return { total, funded, fundedAmount, approvedAmount, pct };
  }, [application]);

  const handleReview = async (milestoneId: string, pass: boolean, reason?: string) => {
    if (!id) return;
    await reviewMilestone(id, milestoneId, {
      result: pass ? '审核通过' : '已驳回',
      comment: reason ?? (pass ? '里程碑完成材料审核通过，同意拨款。' : '驳回'),
      reviewer: '张主任',
    });
    showToast(pass ? '审核通过' : '已驳回');
  };

  const handleRelease = async (milestoneId: string) => {
    if (!id) return;
    await releaseFund(id, milestoneId);
    showToast('放款成功，资金已到账');
  };

  const confirmReject = () => {
    if (!rejectModal) return;
    if (!rejectModal.reason.trim()) {
      showToast('请填写驳回原因');
      return;
    }
    handleReview(rejectModal.milestoneId, false, rejectModal.reason);
    setRejectModal(null);
  };

  const columns = [
    {
      key: 'index',
      title: '序号',
      render: (row: Milestone) => (
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
          {row.index}
        </div>
      ),
    },
    {
      key: 'name',
      title: '里程碑名称',
      render: (row: Milestone) => (
        <div>
          <div className="font-medium text-gray-900">{row.name}</div>
          <div className="text-xs text-gray-400">{row.description}</div>
        </div>
      ),
    },
    {
      key: 'pct',
      title: '占比',
      render: (row: Milestone) => {
        const approved = application?.approvedAmount ?? 0;
        const pct = approved > 0 ? (row.amount / approved) * 100 : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-medium text-gray-600">{pct.toFixed(0)}%</span>
          </div>
        );
      },
    },
    {
      key: 'amount',
      title: '计划金额',
      render: (row: Milestone) => (
        <span className="font-semibold text-amber-700">{formatAmount(row.amount)}</span>
      ),
    },
    {
      key: 'deliverables',
      title: '完成证明材料',
      render: (row: Milestone) => {
        const count = row.deliverables?.length ?? 0;
        if (count === 0) {
          return <span className="text-xs text-gray-400">未提交</span>;
        }
        return (
          <button
            onClick={() => console.log('查看材料', row)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
          >
            <FileText className="w-3.5 h-3.5" />
            {count} 份
          </button>
        );
      },
    },
    {
      key: 'status',
      title: '当前状态',
      render: (row: Milestone) => <MilestoneStatusBadge status={row.status} />,
    },
    {
      key: 'action',
      title: '操作',
      render: (row: Milestone) => {
        if (row.status === '待审核') {
          return (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleReview(row.id, true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-success-600 rounded-lg hover:bg-success-700"
              >
                <Check className="w-3.5 h-3.5" />
                审核通过
              </button>
              <button
                onClick={() => setRejectModal({ milestoneId: row.id, reason: '' })}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-danger-600 rounded-lg hover:bg-danger-700"
              >
                <X className="w-3.5 h-3.5" />
                驳回
              </button>
            </div>
          );
        }
        if (row.status === '审核通过') {
          const d = disbursementMap[row.id];
          if (d?.status === '已到账') {
            return null;
          }
          return (
            <button
              onClick={() => handleRelease(row.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#5a4a1a] bg-[#eab308] rounded-lg hover:bg-amber-600"
            >
              <CreditCard className="w-3.5 h-3.5" />
              确认放款
            </button>
          );
        }
        if (row.status === '已拨款') {
          const d = disbursementMap[row.id];
          return (
            <button
              onClick={() => setDetailModal({ milestone: row, disbursement: d })}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-success-700 bg-success-50 border border-success-200 rounded-lg hover:bg-success-100"
            >
              <CreditCard className="w-3.5 h-3.5" />
              查看详情
            </button>
          );
        }
        if (row.status === '已驳回') {
          return (
            <span className="text-xs text-danger-600">
              {row.reviewComment ?? '已驳回'}
            </span>
          );
        }
        return <span className="text-xs text-gray-400">—</span>;
      },
    },
  ];

  if (!application) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
        <div className="text-lg text-gray-500">加载申请详情中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-primary-900 text-white px-4 py-3 rounded-lg shadow-lg border border-accent/40 text-sm">
          {toast}
        </div>
      )}
      {loading && (
        <div className="fixed top-4 right-4 bg-white px-4 py-2 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-600 z-40">
          处理中...
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/review')}
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">里程碑拨款审核</h2>
          <p className="text-sm text-gray-500">审核里程碑完成情况并拨付对应款项</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-lg font-bold text-gray-900">
                  {application.enterpriseName}
                </h3>
                <StatusBadge status={application.status} size="sm" />
              </div>
              <div className="text-sm text-gray-500 mb-2">
                申请编号：{application.id} · 申请人：{application.applicant}
              </div>
              <DirectionTag directions={application.directions} />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-gray-500">核定额度</div>
              <div className="text-xl font-bold text-amber-700">
                {formatAmount(application.approvedAmount ?? 0)}
              </div>
            </div>
            <div className="w-px h-12 bg-gray-200" />
            <div className="text-right">
              <div className="text-xs text-gray-500">已拨付</div>
              <div className="text-xl font-bold text-success-700">
                {formatAmount(progress.fundedAmount)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-500" />
            里程碑明细表
          </h3>
        </div>
        <DataTable
          columns={columns}
          data={application.milestones ?? []}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">拨款进度汇总</h3>
          <div className="text-sm">
            已拨 <span className="font-bold text-success-600">{progress.funded}</span> 笔 /
            共 <span className="font-bold text-gray-900">{progress.total}</span> 笔
          </div>
        </div>
        <div className="relative h-5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all"
            style={{ width: `${progress.pct}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-700">
            {progress.pct.toFixed(1)}%
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 text-sm">
          <div>
            <span className="text-gray-500">已拨金额：</span>
            <span className="font-bold text-success-700">
              {formatAmount(progress.fundedAmount)}
            </span>
          </div>
          <div>
            <span className="text-gray-500">剩余待拨：</span>
            <span className="font-bold text-amber-700">
              {formatAmount(progress.approvedAmount - progress.fundedAmount)}
            </span>
          </div>
        </div>
      </div>

      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[480px] shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-danger-100 flex items-center justify-center">
                <X className="w-5 h-5 text-danger-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">驳回里程碑审核</h3>
                <p className="text-sm text-gray-500">请详细说明驳回原因</p>
              </div>
            </div>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="请填写驳回原因（必填）..."
              rows={4}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-danger-400 resize-none"
            />
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setRejectModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={confirmReject}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-danger-600 hover:bg-danger-700"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}

      {detailModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[420px] shadow-2xl">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-full bg-success-100 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-success-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {detailModal.milestone.name} · 拨款详情
                </h3>
                <p className="text-xs text-gray-500">金额：{formatAmount(detailModal.milestone.amount)}</p>
              </div>
            </div>
            {detailModal.disbursement ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">交易流水号</span>
                  <span className="text-sm font-mono font-semibold text-gray-900">
                    {detailModal.disbursement.transactionId ?? '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">申请时间</span>
                  <span className="text-sm text-gray-900">
                    {formatDate(detailModal.disbursement.requestedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">放款时间</span>
                  <span className="text-sm text-gray-900">
                    {detailModal.disbursement.disbursedAt
                      ? formatDate(detailModal.disbursement.disbursedAt)
                      : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg border border-success-200">
                  <span className="text-sm text-success-700 font-medium">到账时间</span>
                  <span className="text-sm font-bold text-success-800">
                    {detailModal.disbursement.arrivedAt
                      ? formatDate(detailModal.disbursement.arrivedAt)
                      : '—'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-gray-400">暂无拨款记录</div>
            )}
            <div className="mt-5">
              <button
                onClick={() => setDetailModal(null)}
                className="w-full px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
