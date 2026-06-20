import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { DirectionTag } from '../../components/DirectionTag';
import { StatusBadge } from '../../components/StatusBadge';
import { cn, formatAmount, formatDate, calculateWeightedScore } from '../../lib/utils';
import type { ExpertScores, ApprovalScores, Milestone } from '../../../shared/types';
import {
  Building2,
  User,
  Phone,
  Calendar,
  Coins,
  FileText,
  ArrowLeft,
  Wallet,
  AlertTriangle,
  Star,
  Check,
} from 'lucide-react';

const EXPERT_DIMENSIONS = [
  { key: 'technical', label: '技术可行性', weight: 0.20 },
  { key: 'economic', label: '经济效益', weight: 0.30 },
  { key: 'team', label: '团队能力', weight: 0.20 },
  { key: 'risk', label: '风险评估', weight: 0.30 },
] as const;

const APPROVAL_DIMENSIONS = [
  { key: 'overall' as const, label: '综合评价', desc: '项目整体价值、企业综合实力' },
  { key: 'amountRationality' as const, label: '额度合理性', desc: '申请金额与项目规模、实际需求的匹配度' },
  { key: 'priority' as const, label: '项目优先级', desc: '产业带动效应、政策契合度、紧急程度' },
] as const;

const MILESTONE_TEMPLATES = [
  { name: '合同签订', pct: 0.30, description: '项目合同签订后，拨付首批启动资金', plannedDate: '2025-07-15' },
  { name: '中期检查', pct: 0.40, description: '项目中期进度检查通过后拨付', plannedDate: '2025-10-15' },
  { name: '验收通过', pct: 0.20, description: '项目整体验收通过后拨付', plannedDate: '2026-01-15' },
  { name: '质保期满', pct: 0.10, description: '质保期结束无重大问题后拨付尾款', plannedDate: '2026-07-15' },
] as const;

export default function ApprovalReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchApplicationById, fetchFundPool, doApprove, applications, fundPool, loading } = useFundStore();
  const [approvedAmountWan, setApprovedAmountWan] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [resultModal, setResultModal] = useState<{
    success: boolean;
    inQueue?: boolean;
    queuePosition?: number;
  } | null>(null);
  const [approvalScores, setApprovalScores] = useState<ApprovalScores>({
    overall: 70,
    amountRationality: 70,
    priority: 70,
  });

  const application = applications.find((a) => a.id === id) || null;

  useEffect(() => {
    if (id) {
      fetchApplicationById(id);
    }
    fetchFundPool();
  }, [id, fetchApplicationById, fetchFundPool]);

  useEffect(() => {
    if (application && approvedAmountWan === 0) {
      const defaultWan = Math.round((application.requestedAmount * 0.7) / 10000);
      setApprovedAmountWan(defaultWan);
    }
  }, [application]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const expertRecord = useMemo(() => {
    return application?.reviewRecords.find(
      (r) => (r.stepName === '专家评审' || r.stepName === '专家评议') && r.result === '通过',
    );
  }, [application]);

  const expertScores: ExpertScores | null = expertRecord?.scores ?? null;
  const expertTotal = expertScores ? calculateWeightedScore(expertScores) : 0;

  const approvalFinalScore = useMemo(() => {
    return Math.round(((approvalScores.overall + approvalScores.amountRationality + approvalScores.priority) / 3) * 10) / 10;
  }, [approvalScores]);

  const handleApprovalScoreChange = (key: keyof ApprovalScores, value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    setApprovalScores({ ...approvalScores, [key]: clamped });
  };

  const approvedAmountYuan = approvedAmountWan * 10000;

  const availableAmount = fundPool?.availableAmount ?? 0;
  const exceeds = approvedAmountYuan > availableAmount;

  const milestones = useMemo(() => {
    return MILESTONE_TEMPLATES.map((tpl, idx) => ({
      index: idx + 1,
      name: tpl.name,
      description: tpl.description,
      plannedDate: tpl.plannedDate,
      pct: tpl.pct,
      amount: Math.round(approvedAmountYuan * tpl.pct),
    }));
  }, [approvedAmountYuan]);

  const handleSubmit = async () => {
    if (!id) return;
    if (approvedAmountYuan <= 0) {
      showToast('请输入核定额度');
      return;
    }
    if (!comment.trim()) {
      showToast('请填写审核意见');
      return;
    }

    try {
      const result = await doApprove(id, {
        approvedAmount: approvedAmountYuan,
        reviewer: '张主任',
        comment,
        milestones: milestones as Omit<Milestone, 'id' | 'status'>[],
        scores: approvalScores,
      });

      if (result?.success) {
        setResultModal({ success: true });
      } else if (result?.inQueue) {
        setResultModal({ success: false, inQueue: true, queuePosition: result.data?.queuePosition });
      }
    } catch (e) {
      showToast('操作失败');
    }
  };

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
          <h2 className="text-xl font-bold text-gray-900">立项核定额度</h2>
          <p className="text-sm text-gray-500">确认核定金额，生成里程碑拨款计划</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Building2 className="w-5 h-5 text-primary-600" />
                  <h3 className="text-lg font-bold text-gray-900">
                    {application.enterpriseName}
                  </h3>
                </div>
                <p className="text-sm text-gray-500 ml-7">申请编号：{application.id}</p>
              </div>
              <StatusBadge status={application.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <User className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">申请人</div>
                  <div className="font-medium text-gray-900">{application.applicant}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">联系电话</div>
                  <div className="font-medium text-gray-900">{application.contactPhone}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">申请时间</div>
                  <div className="font-medium text-gray-900">
                    {formatDate(application.createdAt)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                <Coins className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <div>
                  <div className="text-xs text-amber-700">申请金额</div>
                  <div className="font-bold text-amber-700">
                    {formatAmount(application.requestedAmount)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <div className="text-sm font-semibold text-gray-700 mb-2">投资方向</div>
              <DirectionTag directions={application.directions} />
            </div>

            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                <FileText className="w-4 h-4" />
                资金用途说明
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {application.usageDescription}
              </div>
            </div>

            {expertScores && (
              <div className="p-5 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border-2 border-amber-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500" />
                    <h4 className="font-bold text-amber-900">专家评分结果</h4>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-amber-700">加权总分</div>
                    <div className="text-3xl font-black text-amber-600">
                      {expertTotal.toFixed(1)}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {EXPERT_DIMENSIONS.map((dim) => {
                    const score = expertScores[dim.key as keyof ExpertScores];
                    return (
                      <div
                        key={dim.key}
                        className="flex items-center justify-between p-3 bg-white/70 rounded-lg"
                      >
                        <div>
                          <div className="text-sm font-medium text-gray-800">{dim.label}</div>
                          <div className="text-xs text-gray-400">
                            权重 {(dim.weight * 100).toFixed(0)}%
                          </div>
                        </div>
                        <div className="text-xl font-bold text-gray-900">{score}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div
            className={cn(
              'rounded-xl p-6 shadow-sm',
              exceeds
                ? 'bg-red-50 border-2 border-red-300'
                : 'bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-400 shadow-[0_0_20px_rgba(217,119,6,0.1)]',
            )}
          >
            <div className="flex items-center gap-2 mb-3">
              <Wallet
                className={cn(
                  'w-6 h-6',
                  exceeds ? 'text-red-500' : 'text-amber-500',
                )}
              />
              <h3
                className={cn(
                  'text-lg font-bold',
                  exceeds ? 'text-red-800' : 'text-amber-900',
                )}
              >
                基金池剩余额度
              </h3>
            </div>
            <div
              className={cn(
                'text-4xl font-black mb-2',
                exceeds ? 'text-red-700' : 'text-amber-700',
              )}
            >
              {formatAmount(availableAmount)}
            </div>
            {exceeds && (
              <div className="flex items-start gap-2 mt-3 p-3 bg-white/70 rounded-lg border border-red-200">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-700">
                  <div className="font-semibold mb-0.5">核定额度超过剩余可用</div>
                  <div className="text-xs">
                    超出 {formatAmount(approvedAmountYuan - availableAmount)}，提交后将进入等待队列
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-5">立项核额评分</h3>

            <div
              className={cn(
                'rounded-xl p-4 mb-5 text-center',
                approvalFinalScore >= 60
                  ? 'bg-gradient-to-br from-primary-50 to-blue-50 border border-primary-300'
                  : 'bg-red-50 border border-red-300',
              )}
            >
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star className={cn('w-4 h-4', approvalFinalScore >= 60 ? 'text-primary-500' : 'text-red-400')} />
                <span className={cn('text-xs font-semibold', approvalFinalScore >= 60 ? 'text-primary-700' : 'text-red-600')}>
                  立项综合评分
                </span>
              </div>
              <div className={cn('text-3xl font-black', approvalFinalScore >= 60 ? 'text-primary-600' : 'text-red-600')}>
                {approvalFinalScore.toFixed(1)}
              </div>
            </div>

            <div className="space-y-4 mb-5">
              {APPROVAL_DIMENSIONS.map((dim) => {
                const score = approvalScores[dim.key];
                return (
                  <div key={dim.key}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{dim.label}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{dim.desc}</div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={score}
                            onChange={(e) =>
                              handleApprovalScoreChange(dim.key, Number(e.target.value))
                            }
                            className="w-16 px-2 py-1 text-center text-lg font-bold text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400"
                          />
                          <span className="text-sm text-gray-400">/100</span>
                        </div>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={score}
                      onChange={(e) =>
                        handleApprovalScoreChange(dim.key, Number(e.target.value))
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                核定额度（万元）
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={approvedAmountWan}
                  onChange={(e) => setApprovedAmountWan(Number(e.target.value))}
                  className="w-full px-4 py-3 pr-14 text-xl font-bold text-gray-900 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-amber-400"
                  placeholder="请输入"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                  万元
                </span>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                申请额 {formatAmount(application.requestedAmount)}，
                建议比例70%起 · 核定总额约{' '}
                <span className="font-semibold text-amber-600">
                  {formatAmount(approvedAmountYuan)}
                </span>
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-gray-700">里程碑拨款计划</div>
                <div className="text-xs text-gray-400">自动生成</div>
              </div>
              <div className="space-y-2">
                {milestones.map((m) => (
                  <div
                    key={m.index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold">
                        {m.index}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-800">{m.name}</div>
                        <div className="text-xs text-gray-400">{(m.pct * 100).toFixed(0)}% · {m.plannedDate}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-amber-700">
                        {formatAmount(m.amount)}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="text-sm font-semibold text-amber-800">合计</div>
                  <div className="text-base font-black text-amber-700">
                    {formatAmount(approvedAmountYuan)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                审核意见 <span className="text-danger-600">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="请填写立项审核意见..."
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl text-base font-bold text-white bg-primary-600 hover:bg-primary-700 transition-all shadow-sm hover:shadow"
            >
              <Check className="w-6 h-6" />
              确认立项核定
            </button>
          </div>
        </div>
      </div>

      {resultModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[420px] shadow-2xl text-center">
            {resultModal.success ? (
              <>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success-100 flex items-center justify-center">
                  <Check className="w-8 h-8 text-success-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">立项成功</h3>
                <p className="text-sm text-gray-500 mb-6">
                  核定额度 {formatAmount(approvedAmountYuan)}，已生成里程碑拨款计划
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
                  <Coins className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  基金余额不足
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  申请已进入等待队列{resultModal.queuePosition && (
                    <>，当前排位
                    <span className="font-bold text-amber-600 mx-1">
                      第 {resultModal.queuePosition} 位
                    </span>
                    </>
                  )}
                  ，待基金额度释放后自动匹配
                </p>
              </>
            )}
            <button
              onClick={() => {
                setResultModal(null);
                navigate('/admin/review');
              }}
              className="w-full px-4 py-3 rounded-xl text-base font-bold text-white bg-primary-600 hover:bg-primary-700"
            >
              返回评审工作台
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
