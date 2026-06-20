import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Download,
  CheckCircle2,
  CreditCard,
  Clock,
  AlertCircle,
  Send,
  Building2,
  Target,
  FileText,
  Paperclip,
  Calendar,
  MessageSquare,
  User,
} from 'lucide-react';
import { useFundStore } from '@/store/useFundStore';
import { LifecycleTimeline } from '@/components/LifecycleTimeline';
import { StatusBadge } from '@/components/StatusBadge';
import { DirectionTag } from '@/components/DirectionTag';
import { cn, formatDate, formatAmount } from '@/lib/utils';
import type {
  FundApplication,
  Milestone,
  MilestoneStatus,
  ReviewRecord,
  SupportingFile,
} from '../../../shared/types';

const MILESTONE_STATUS_STYLES: Record<MilestoneStatus, string> = {
  待启动: 'bg-gray-100 text-gray-600 border-gray-200',
  待审核: 'bg-warning-50 text-warning-700 border-warning-200',
  审核通过: 'bg-primary-50 text-primary-700 border-primary-200',
  已拨款: 'bg-success-50 text-success-700 border-success-200',
  已驳回: 'bg-danger-50 text-danger-700 border-danger-200',
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};

function ReviewRecordItem({ record }: { record: ReviewRecord }) {
  const [expanded, setExpanded] = useState(true);
  const hasExpertScores = record.scores && record.weightedScore;
  const hasPreliminaryScores = !!record.preliminaryScores;
  const hasApprovalScores = !!record.approvalScores;
  const hasFinalScore = record.finalScore !== undefined && record.finalScore !== null;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
              record.result === '通过'
                ? 'bg-success-100 text-success-600'
                : 'bg-danger-100 text-danger-600',
            )}
          >
            {record.result === '通过' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">{record.stepName}</span>
              {record.stage && (
                <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-gray-100 text-gray-600">
                  {record.stage}
                </span>
              )}
              <span
                className={cn(
                  'px-2 py-0.5 text-xs font-medium rounded-full',
                  record.result === '通过'
                    ? 'bg-success-100 text-success-700'
                    : 'bg-danger-100 text-danger-700',
                )}
              >
                {record.result}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {record.reviewer}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(record.reviewedAt)}
              </span>
              {hasFinalScore && (
                <span className="flex items-center gap-1 text-amber-700 font-semibold">
                  <Target className="w-3 h-3" />
                  {record.finalScore}分
                </span>
              )}
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
        )}
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-gray-100">
          <div className="pt-3">
            <div className="flex items-start gap-2 text-sm">
              <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-gray-500 mb-1">评审意见</div>
                <p className="text-gray-700 leading-relaxed">
                  {record.comment}
                </p>
              </div>
            </div>

            {hasPreliminaryScores && (
              <div className="mt-4 p-3 bg-warning-50/50 rounded-lg border border-warning-100">
                <div className="text-xs text-gray-600 font-medium mb-2">
                  初审评分明细
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">资料完整性</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.preliminaryScores!.completeness}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">合规性审查</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.preliminaryScores!.compliance}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">综合印象</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.preliminaryScores!.overall}
                    </div>
                  </div>
                </div>
                {hasFinalScore && (
                  <div className="mt-3 pt-3 border-t border-warning-200/50 flex items-center justify-between">
                    <span className="text-xs text-gray-600">综合平均分</span>
                    <span className="text-lg font-bold text-warning-700">
                      {record.finalScore} 分
                    </span>
                  </div>
                )}
              </div>
            )}

            {hasExpertScores && (
              <div className="mt-4 p-3 bg-amber-50/50 rounded-lg border border-amber-100">
                <div className="text-xs text-gray-600 font-medium mb-2">
                  专家评分明细
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">技术可行性</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.scores!.technical}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">经济可行性</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.scores!.economic}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">团队实力</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.scores!.team}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">风险控制</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.scores!.risk}
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-amber-200/50 flex items-center justify-between">
                  <span className="text-xs text-gray-600">加权总分</span>
                  <span className="text-lg font-bold text-amber-700">
                    {record.weightedScore} 分
                  </span>
                </div>
              </div>
            )}

            {hasApprovalScores && (
              <div className="mt-4 p-3 bg-primary-50/50 rounded-lg border border-primary-100">
                <div className="text-xs text-gray-600 font-medium mb-2">
                  立项核额评分明细
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">综合评价</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.approvalScores!.overall}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">额度合理性</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.approvalScores!.amountRationality}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">项目优先级</div>
                    <div className="font-bold text-gray-900 mt-0.5">
                      {record.approvalScores!.priority}
                    </div>
                  </div>
                </div>
                {hasFinalScore && (
                  <div className="mt-3 pt-3 border-t border-primary-200/50 flex items-center justify-between">
                    <span className="text-xs text-gray-600">综合平均分</span>
                    <span className="text-lg font-bold text-primary-700">
                      {record.finalScore} 分
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MilestoneItem({
  milestone,
  disbursement,
}: {
  milestone: Milestone;
  disbursement: FundApplication['disbursements'] extends infer D
    ? D extends any[]
      ? D[number] | undefined
      : never
    : never;
}) {
  const [expanded, setExpanded] = useState(
    milestone.status === '已拨款' || milestone.status === '待审核',
  );

  const StatusIcon = () => {
    switch (milestone.status) {
      case '已拨款':
        return <CheckCircle2 className="w-5 h-5 text-success-600" />;
      case '待审核':
        return <Clock className="w-5 h-5 text-warning-500" />;
      case '审核通过':
        return <CheckCircle2 className="w-5 h-5 text-primary-600" />;
      case '已驳回':
        return <AlertCircle className="w-5 h-5 text-danger-600" />;
      default:
        return <div className="w-5 h-5 rounded-full bg-gray-300" />;
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setExpanded(!expanded)}
        className={cn(
          'w-full text-left p-4 rounded-xl border transition-all',
          milestone.status === '已拨款'
            ? 'border-success-200 bg-success-50/40'
            : milestone.status === '待审核'
              ? 'border-warning-200 bg-warning-50/40'
              : milestone.status === '审核通过'
                ? 'border-primary-200 bg-primary-50/40'
                : 'border-gray-200 bg-white',
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
              milestone.status === '已拨款' && 'bg-success-100',
              milestone.status === '待审核' && 'bg-warning-100',
              milestone.status === '审核通过' && 'bg-primary-100',
              milestone.status === '待启动' && 'bg-gray-100',
              milestone.status === '已驳回' && 'bg-danger-100',
            )}
          >
            <StatusIcon />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded">
                    里程碑 {milestone.index}
                  </span>
                  <span className="font-bold text-gray-900">
                    {milestone.name}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    计划：
                    <span className="font-semibold text-gray-700">
                      {formatAmount(milestone.amount)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(milestone.plannedDate)}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded-full border flex-shrink-0',
                  MILESTONE_STATUS_STYLES[milestone.status],
                )}
              >
                {milestone.status}
              </span>
            </div>

            {expanded && milestone.description && (
              <div className="mt-3 text-xs text-gray-600 bg-white/60 p-2.5 rounded-lg border border-gray-100">
                {milestone.description}
              </div>
            )}

            {expanded && milestone.status === '待审核' && (
              <div className="mt-3 flex items-center gap-2 text-xs text-warning-700 bg-warning-100/60 p-2.5 rounded-lg">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span>管委会审核中，请耐心等待...</span>
              </div>
            )}

            {expanded &&
              milestone.status === '已拨款' &&
              disbursement && (
                <div className="mt-3 space-y-2 bg-gradient-to-br from-success-50 to-emerald-50 p-3.5 rounded-xl border border-success-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-success-600 flex-shrink-0" />
                    <span className="text-sm font-bold text-success-800">
                      拨款已到账
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-success-600/70">拨款金额</div>
                      <div className="font-bold text-success-800 mt-0.5">
                        {formatAmount(disbursement.amount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-success-600/70">流水号</div>
                      <div className="font-mono text-success-800 mt-0.5 truncate">
                        {disbursement.transactionId || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-success-600/70">放款时间</div>
                      <div className="text-success-800 mt-0.5">
                        {disbursement.disbursedAt
                          ? formatDate(disbursement.disbursedAt)
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-success-600/70">到账时间</div>
                      <div className="text-success-800 mt-0.5">
                        {disbursement.arrivedAt
                          ? formatDate(disbursement.arrivedAt)
                          : '—'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pt-2 mt-2 border-t border-success-200/60">
                    <CreditCard className="w-3.5 h-3.5 text-success-600" />
                    <span className="text-xs font-medium text-success-700">
                      状态：{disbursement.status}
                    </span>
                  </div>
                </div>
              )}

            {expanded &&
              milestone.reviewComment &&
              (milestone.status === '审核通过' || milestone.status === '已驳回') && (
                <div
                  className={cn(
                    'mt-3 p-2.5 rounded-lg text-xs',
                    milestone.status === '审核通过'
                      ? 'bg-primary-50 border border-primary-100 text-primary-800'
                      : 'bg-danger-50 border border-danger-100 text-danger-800',
                  )}
                >
                  <div className="font-medium mb-0.5">审核意见</div>
                  <div>{milestone.reviewComment}</div>
                </div>
              )}
          </div>
        </div>
      </button>
    </div>
  );
}

export default function ApplicationDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const {
    applications,
    fundPool,
    loading,
    fetchApplicationById,
    fetchFundPool,
    completeApplication,
    setUser,
  } = useFundStore();
  const [toast, setToast] = useState<string | null>(null);

  const application = useMemo(
    () => applications.find((a) => a.id === id) || null,
    [applications, id],
  );

  useEffect(() => {
    setUser('enterprise', '天航智能装备有限公司');
    if (id) {
      fetchApplicationById(id);
      fetchFundPool();
    }
  }, [id, fetchApplicationById, fetchFundPool, setUser]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const allMilestonesDisbursed = useMemo(() => {
    if (!application?.milestones || application.milestones.length === 0)
      return false;
    return application.milestones.every((m) => m.status === '已拨款');
  }, [application]);

  const canComplete =
    application?.status === '拨付中' && allMilestonesDisbursed;

  const totalApproved = application?.approvedAmount || 0;
  const totalDisbursed = useMemo(() => {
    if (!application?.disbursements) return 0;
    return application.disbursements
      .filter((d) => d.status === '已到账')
      .reduce((sum, d) => sum + d.amount, 0);
  }, [application]);
  const progressPct =
    totalApproved > 0 ? Math.min((totalDisbursed / totalApproved) * 100, 100) : 0;

  const handleComplete = async () => {
    if (!id) return;
    await completeApplication(id);
    showToast('结题申请已提交！');
  };

  if (!application) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/enterprise/applications')}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>返回申请列表</span>
        </button>
        <div className="py-24 text-center text-gray-400">
          {loading ? '加载中...' : '未找到该申请记录'}
        </div>
      </div>
    );
  }

  const sortedMilestones = [...(application.milestones || [])].sort(
    (a, b) => a.index - b.index,
  );

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-gray-900 text-white rounded-lg shadow-xl">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/enterprise/applications')}
            className="w-10 h-10 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900 truncate">
                申请详情
              </h1>
              <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                {application.id}
              </span>
              <StatusBadge status={application.status} />
            </div>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
              <Building2 className="w-4 h-4" />
              <span>{application.enterpriseName}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <LifecycleTimeline application={application} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              <h2 className="font-bold text-gray-900">申请基本信息</h2>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1.5">
                    企业名称
                  </div>
                  <div className="font-semibold text-gray-900">
                    {application.enterpriseName}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1.5">
                    申请人 / 联系电话
                  </div>
                  <div className="font-semibold text-gray-900">
                    {application.applicant} / {application.contactPhone}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1.5">
                    投资方向
                  </div>
                  <DirectionTag directions={application.directions} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1.5">
                    申请时间
                  </div>
                  <div className="font-semibold text-gray-900">
                    {formatDate(application.createdAt)}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="text-xs text-gray-500 mb-1">申请金额</div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatAmount(application.requestedAmount)}
                  </div>
                </div>
                <div
                  className={cn(
                    'p-3 rounded-xl',
                    application.approvedAmount
                      ? 'bg-amber-50 border border-amber-100'
                      : 'bg-gray-50',
                  )}
                >
                  <div
                    className={cn(
                      'text-xs mb-1',
                      application.approvedAmount
                        ? 'text-amber-600'
                        : 'text-gray-500',
                    )}
                  >
                    核定金额
                  </div>
                  <div
                    className={cn(
                      'text-lg font-bold',
                      application.approvedAmount
                        ? 'text-amber-700'
                        : 'text-gray-300',
                    )}
                  >
                    {application.approvedAmount
                      ? formatAmount(application.approvedAmount)
                      : '—'}
                  </div>
                </div>
                <div
                  className={cn(
                    'p-3 rounded-xl',
                    totalDisbursed > 0
                      ? 'bg-success-50 border border-success-100'
                      : 'bg-gray-50',
                  )}
                >
                  <div
                    className={cn(
                      'text-xs mb-1',
                      totalDisbursed > 0
                        ? 'text-success-600'
                        : 'text-gray-500',
                    )}
                  >
                    已到账金额
                  </div>
                  <div
                    className={cn(
                      'text-lg font-bold',
                      totalDisbursed > 0
                        ? 'text-success-700'
                        : 'text-gray-300',
                    )}
                  >
                    {totalDisbursed > 0 ? formatAmount(totalDisbursed) : '—'}
                  </div>
                </div>
              </div>

              {application.usageDescription && (
                <div className="pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">
                    资金用途说明
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-700 leading-relaxed whitespace-pre-wrap border border-gray-100">
                    {application.usageDescription}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <Paperclip className="w-5 h-5 text-primary-600" />
              <h2 className="font-bold text-gray-900">佐证材料</h2>
              <span className="ml-auto text-xs text-gray-500">
                共 {application.supportingFiles.length} 个文件
              </span>
            </div>
            <div className="p-5">
              {application.supportingFiles.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-sm">
                  暂无佐证材料
                </div>
              ) : (
                <div className="space-y-2">
                  {application.supportingFiles.map(
                    (file: SupportingFile) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <Paperclip className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-800 truncate">
                            {file.name}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                            <span>{formatFileSize(file.size)}</span>
                            <span>
                              上传于 {formatDate(file.uploadedAt)}
                            </span>
                          </div>
                        </div>
                        <button className="w-9 h-9 rounded-lg group-hover:bg-white flex items-center justify-center text-gray-400 hover:text-primary-600 hover:border hover:border-primary-200 transition-all">
                          <Download className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" />
              <h2 className="font-bold text-gray-900">评审意见</h2>
              <span className="ml-auto text-xs text-gray-500">
                共 {application.reviewRecords.length} 条记录
              </span>
            </div>
            <div className="p-5">
              {application.reviewRecords.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-sm">
                  暂无评审记录
                </div>
              ) : (
                <div className="space-y-3">
                  {application.reviewRecords.map((r: ReviewRecord) => (
                    <ReviewRecordItem key={r.id} record={r} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="sticky top-6 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <Target className="w-5 h-5 text-amber-600" />
                <h2 className="font-bold text-gray-900">里程碑拨款追踪</h2>
              </div>

              {sortedMilestones.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">
                  项目尚未立项，暂无里程碑
                </div>
              ) : (
                <div className="p-5">
                  <div className="mb-5 p-4 rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-xs text-amber-700/70 font-medium">
                          拨款进度
                        </div>
                        <div className="text-2xl font-bold text-amber-700 mt-1">
                          {progressPct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-amber-700/70">
                          已到账 / 核定
                        </div>
                        <div className="text-sm font-semibold text-amber-800 mt-1">
                          {formatAmount(totalDisbursed)} /{' '}
                          {formatAmount(totalApproved)}
                        </div>
                      </div>
                    </div>
                    <div className="relative h-3 bg-amber-100 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="space-y-3 flex-1">
                      {sortedMilestones.map((m, idx) => (
                        <div key={m.id} className="relative">
                          <MilestoneItem
                            milestone={m}
                            disbursement={application.disbursements?.find(
                              (d) => d.milestoneId === m.id,
                            )}
                          />
                          {idx < sortedMilestones.length - 1 && (
                            <div className="absolute left-[1.625rem] top-full w-0.5 h-3 bg-gray-200" />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="w-1.5 bg-gray-100 rounded-full flex-shrink-0 relative overflow-hidden">
                      <div
                        className="absolute inset-x-0 top-0 bg-gradient-to-b from-success-400 via-amber-400 to-amber-500 rounded-full transition-all"
                        style={{ height: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {fundPool && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">
                  基金池概况
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">总额度</span>
                    <span className="font-bold text-gray-900">
                      {formatAmount(fundPool.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">已拨付</span>
                    <span className="font-semibold text-success-700">
                      {formatAmount(fundPool.disbursedAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-600">剩余可用</span>
                    <span className="font-bold text-amber-700">
                      {formatAmount(fundPool.availableAmount)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {canComplete && (
              <button
                onClick={handleComplete}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-gradient-to-r from-success-500 to-emerald-600 hover:from-success-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98]"
              >
                <Send className="w-5 h-5" />
                <span>申请结题</span>
              </button>
            )}

            {application.status === '已结题' && (
              <div className="p-4 rounded-xl bg-success-50 border border-success-200 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-success-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-success-800">项目已完成结题</div>
                  <div className="text-xs text-success-700 mt-0.5">
                    所有拨款已到账，项目顺利完成
                  </div>
                </div>
              </div>
            )}

            <Link
              to="/enterprise/apply"
              className="w-full flex items-center justify-center gap-2 px-5 py-3 border-2 border-dashed border-gray-300 hover:border-accent hover:text-amber-700 text-gray-600 font-semibold rounded-xl transition-all"
            >
              <FileText className="w-4.5 h-4.5" />
              <span>发起新的申请</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
