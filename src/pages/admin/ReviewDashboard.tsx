import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { ApplicationCard } from '../../components/ApplicationCard';
import { DirectionTag } from '../../components/DirectionTag';
import { StatusBadge } from '../../components/StatusBadge';
import { cn, formatAmount, formatDate, calculateWeightedScore } from '../../lib/utils';
import type { FundApplication } from '../../../shared/types';
import {
  Building2,
  Calendar,
  Coins,
  Check,
  X,
  Search,
  Filter,
} from 'lucide-react';

type TabKey = 'preliminary' | 'expert' | 'approval' | 'funding';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'preliminary', label: '待初审队列' },
  { key: 'expert', label: '专家评审队列' },
  { key: 'approval', label: '立项核定队列' },
  { key: 'funding', label: '拨款审核队列' },
];

export default function ReviewDashboard() {
  const navigate = useNavigate();
  const { fetchApplications, fetchFundPool, applications, doPreliminary, loading } = useFundStore();
  const [activeTab, setActiveTab] = useState<TabKey>('preliminary');
  const [rejectModal, setRejectModal] = useState<{ id: string; reason: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
    fetchFundPool();
  }, [fetchApplications, fetchFundPool]);

  const queues = useMemo(() => {
    const preliminary = applications.filter((a) => a.status === '待初审');

    const expert = applications.filter((a) => {
      if (a.status !== '初审通过' && a.status !== '评审中') return false;
      if (a.reviewProgress?.expertDone) return false;
      const hasPrelimPass = a.reviewRecords.some(
        (r) => (r.stepName === '初审' || r.stepName === '资格初审') && r.result === '通过',
      );
      const hasExpert = a.reviewRecords.some(
        (r) => r.stepName === '专家评审' || r.stepName === '专家评议',
      );
      return hasPrelimPass && !hasExpert;
    });

    const approval = applications.filter((a) => {
      if (a.status !== '评审中') return false;
      if (a.reviewProgress?.approvalDone || a.approvedAmount) return false;
      const expertRecord = a.reviewRecords.find(
        (r) =>
          (r.stepName === '专家评审' || r.stepName === '专家评议') && r.result === '通过',
      );
      if (!expertRecord?.scores) return false;
      const score = expertRecord.weightedScore ?? calculateWeightedScore(expertRecord.scores);
      return score >= 60;
    });

    const funding = applications.filter((a) => {
      if (a.status !== '已立项' && a.status !== '拨付中') return false;
      if (a.inQueue) return false;
      return a.milestones?.some((m) => m.status === '待审核');
    });

    return { preliminary, expert, approval, funding };
  }, [applications]);

  const queueCounts = {
    preliminary: queues.preliminary.length,
    expert: queues.expert.length,
    approval: queues.approval.length,
    funding: queues.funding.length,
  };

  const currentList = queues[activeTab];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handlePreliminaryPass = (id: string) => {
    doPreliminary(id, {
      pass: true,
      opinion: '资格初审通过，进入专家评审阶段。',
      reviewer: '张主任',
      scores: { completeness: 80, compliance: 80, overall: 80 },
    }).then(() => {
      showToast('初审通过，申请已进入专家评审队列');
    });
  };

  const handlePreliminaryReject = (id: string) => {
    setRejectModal({ id, reason: '' });
  };

  const confirmReject = () => {
    if (!rejectModal) return;
    if (!rejectModal.reason.trim()) {
      showToast('请填写驳回原因');
      return;
    }
    doPreliminary(rejectModal.id, {
      pass: false,
      opinion: rejectModal.reason,
      reviewer: '张主任',
      scores: { completeness: 50, compliance: 50, overall: 50 },
    }).then(() => {
      setRejectModal(null);
      showToast('已驳回申请');
    });
  };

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

      <div className="bg-white rounded-xl border border-gray-200 p-2 shadow-sm">
        <div className="flex items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all',
                activeTab === tab.key
                  ? 'bg-amber-50 text-amber-700 border border-amber-300 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50',
              )}
            >
              {tab.label}
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-bold',
                  activeTab === tab.key
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-200 text-gray-600',
                )}
              >
                {queueCounts[tab.key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索企业名称..."
            className="pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm w-64 focus:outline-none focus:border-amber-400"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Filter className="w-4 h-4" />
          共 <span className="font-semibold text-gray-900">{currentList.length}</span> 条
        </div>
      </div>

      {currentList.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
          <div className="text-5xl mb-4">📋</div>
          <div className="text-lg font-semibold text-gray-700 mb-1">队列暂空</div>
          <div className="text-sm text-gray-400">该评审队列暂无待处理申请</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {currentList.map((app) => (
            <ReviewQueueCard
              key={app.id}
              application={app}
              tab={activeTab}
              onPreliminaryPass={() => handlePreliminaryPass(app.id)}
              onPreliminaryReject={() => handlePreliminaryReject(app.id)}
              onEnterReview={(path) => navigate(path)}
            />
          ))}
        </div>
      )}

      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[480px] shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-1">驳回申请</h3>
            <p className="text-sm text-gray-500 mb-4">请填写驳回原因（必填）</p>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="请详细说明驳回原因..."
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
    </div>
  );
}

interface ReviewQueueCardProps {
  application: FundApplication;
  tab: TabKey;
  onPreliminaryPass: () => void;
  onPreliminaryReject: () => void;
  onEnterReview: (path: string) => void;
}

function ReviewQueueCard({
  application,
  tab,
  onPreliminaryPass,
  onPreliminaryReject,
  onEnterReview,
}: ReviewQueueCardProps) {
  const expertRecord = application.reviewRecords.find(
    (r) =>
      (r.stepName === '专家评审' || r.stepName === '专家评议') && r.result === '通过',
  );
  const expertScore =
    expertRecord?.scores && expertRecord.weightedScore !== undefined
      ? expertRecord.weightedScore
      : expertRecord?.scores
        ? calculateWeightedScore(expertRecord.scores)
      : null;

  const pendingMilestones =
    application.milestones?.filter((m) => m.status === '待审核').length ?? 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:border-amber-300 hover:shadow-md transition-all">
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

      {tab === 'expert' && expertScore !== null && (
        <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-xs text-amber-700 mb-1">专家加权总分</div>
          <div
            className={cn(
              'text-2xl font-bold',
              expertScore >= 60 ? 'text-success-600' : 'text-danger-600',
            )}
          >
            {expertScore.toFixed(1)}
          </div>
        </div>
      )}

      {tab === 'funding' && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-700 mb-1">待审核里程碑</div>
          <div className="text-xl font-bold text-blue-600">{pendingMilestones} 个</div>
        </div>
      )}

      {tab === 'preliminary' ? (
        <div className="flex gap-2">
          <button
            onClick={onPreliminaryPass}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white bg-success-600 hover:bg-success-700 transition-colors"
          >
            <Check className="w-4 h-4" />
            初审通过
          </button>
          <button
            onClick={onPreliminaryReject}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white bg-danger-600 hover:bg-danger-700 transition-colors"
          >
            <X className="w-4 h-4" />
            驳回
          </button>
        </div>
      ) : tab === 'expert' ? (
        <button
          onClick={() => onEnterReview(`/admin/review/expert/${application.id}`)}
          className="w-full px-3 py-2 rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors"
        >
          进入评分
        </button>
      ) : tab === 'approval' ? (
        <button
          onClick={() => onEnterReview(`/admin/review/approval/${application.id}`)}
          className="w-full px-3 py-2 rounded-lg text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 transition-colors"
        >
          核定立项
        </button>
      ) : (
        <button
          onClick={() => onEnterReview(`/admin/funding/${application.id}`)}
          className="w-full px-3 py-2 rounded-lg text-sm font-medium text-white bg-accent hover:bg-amber-700 transition-colors text-[#5a4a1a]"
          style={{ backgroundColor: '#eab308' }}
        >
          审核拨款
        </button>
      )}
    </div>
  );
}
