import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { DirectionTag } from '../../components/DirectionTag';
import { StatusBadge } from '../../components/StatusBadge';
import { cn, formatAmount, formatDate, calculateWeightedScore } from '../../lib/utils';
import type { ExpertScores } from '../../../shared/types';
import {
  Building2,
  User,
  Phone,
  Calendar,
  Coins,
  FileText,
  Paperclip,
  Users,
  ArrowLeft,
  Star,
} from 'lucide-react';

const DIMENSIONS = [
  { key: 'technical', label: '技术可行性', weight: 0.20, desc: '技术路线合理性、创新性、可实现性' },
  { key: 'economic', label: '经济效益', weight: 0.30, desc: '预期收益、市场前景、投资回报' },
  { key: 'team', label: '团队能力', weight: 0.20, desc: '核心团队背景、执行力、行业经验' },
  { key: 'risk', label: '风险评估', weight: 0.30, desc: '风险可控程度（得分越高风险越低）' },
] as const;

export default function ExpertReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchApplicationById, doExpertScore, applications, loading } = useFundStore();
  const [scores, setScores] = useState<ExpertScores>({
    technical: 70,
    economic: 70,
    team: 70,
    risk: 70,
  });
  const [comment, setComment] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const application = applications.find((a) => a.id === id) || null;

  useEffect(() => {
    if (id) fetchApplicationById(id);
  }, [id, fetchApplicationById]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const weightedScore = calculateWeightedScore(scores);
  const isPassed = weightedScore >= 60;

  const handleSubmit = async () => {
    if (!id) return;
    if (!comment.trim()) {
      showToast('请填写评审意见');
      return;
    }
    await doExpertScore(id, {
      scores,
      reviewer: '张主任',
      comment,
    });
    showToast(
      isPassed
        ? `专家评审通过！综合得分 ${weightedScore.toFixed(1)} 分`
        : `专家评审未通过，综合得分 ${weightedScore.toFixed(1)} 分（低于60分）`,
    );
    setTimeout(() => navigate('/admin/review'), 2000);
  };

  const handleScoreChange = (key: keyof ExpertScores, value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    setScores({ ...scores, [key]: clamped });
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
          <h2 className="text-xl font-bold text-gray-900">专家打分评议</h2>
          <p className="text-sm text-gray-500">多维度综合评分，加权计算总分</p>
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

            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                <Paperclip className="w-4 h-4" />
                佐证材料
                <span className="text-xs font-normal text-gray-400">
                  （共 {application.supportingFiles.length} 份）
                </span>
              </div>
              {application.supportingFiles.length === 0 ? (
                <div className="p-4 border border-dashed border-gray-300 rounded-lg text-sm text-gray-400 text-center">
                  未上传佐证材料
                </div>
              ) : (
                <div className="space-y-2">
                  {application.supportingFiles.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {f.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {(f.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <button className="px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-lg">
                        查看
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm sticky top-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">专家评分表</h3>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-5">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-300">
                <Users className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-xs text-gray-500">评审人</div>
                <div className="font-bold text-gray-900">张主任</div>
              </div>
            </div>

            <div
              className={cn(
                'rounded-xl p-5 mb-6 text-center',
                isPassed
                  ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-400 shadow-[0_0_20px_rgba(217,119,6,0.15)]'
                  : 'bg-red-50 border-2 border-red-300',
              )}
            >
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star
                  className={cn(
                    'w-4 h-4',
                    isPassed ? 'text-amber-500' : 'text-red-400',
                  )}
                />
                <span
                  className={cn(
                    'text-xs font-semibold',
                    isPassed ? 'text-amber-700' : 'text-red-600',
                  )}
                >
                  综合加权总分
                </span>
              </div>
              <div
                className={cn(
                  'text-5xl font-black tracking-tight mb-1',
                  isPassed ? 'text-amber-600' : 'text-red-600',
                )}
              >
                {weightedScore.toFixed(1)}
              </div>
              <div
                className={cn(
                  'text-sm font-medium',
                  isPassed ? 'text-amber-700' : 'text-red-600',
                )}
              >
                {isPassed ? (
                  '≥ 60 分及格线，评审通过'
                ) : (
                  <>
                    <span className="font-bold">低于 60 分及格线</span>，评审不予通过
                  </>
                )}
              </div>
            </div>

            <div className="space-y-5 mb-6">
              {DIMENSIONS.map((dim) => {
                const score = scores[dim.key as keyof ExpertScores];
                const weighted = (score * dim.weight).toFixed(1);
                return (
                  <div key={dim.key}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-800">
                          {dim.label}
                          <span className="text-xs font-normal text-amber-600 ml-1">
                            （权重 {(dim.weight * 100).toFixed(0)}%）
                          </span>
                        </div>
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
                              handleScoreChange(
                                dim.key as keyof ExpertScores,
                                Number(e.target.value),
                              )
                            }
                            className="w-16 px-2 py-1 text-center text-lg font-bold text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400"
                          />
                          <span className="text-sm text-gray-400">/100</span>
                        </div>
                        <div className="text-xs text-amber-600 mt-0.5">
                          加权：<span className="font-semibold">{weighted}</span> 分
                        </div>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={score}
                      onChange={(e) =>
                        handleScoreChange(
                          dim.key as keyof ExpertScores,
                          Number(e.target.value),
                        )
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                评审意见 <span className="text-danger-600">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="请详细填写评审意见..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            <button
              onClick={handleSubmit}
              className={cn(
                'w-full px-4 py-4 rounded-xl text-base font-bold text-white transition-all shadow-sm hover:shadow',
                isPassed
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-gray-600 hover:bg-gray-700',
              )}
            >
              提交评审结果（{isPassed ? '通过' : '不通过'}）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
