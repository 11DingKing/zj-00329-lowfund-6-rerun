import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { DirectionTag } from '../../components/DirectionTag';
import { StatusBadge } from '../../components/StatusBadge';
import { cn, formatAmount, formatDate } from '../../lib/utils';
import type { PreliminaryScores } from '../../../shared/types';
import {
  Building2,
  User,
  Phone,
  Calendar,
  Coins,
  FileText,
  Paperclip,
  Users,
  Check,
  X,
  ArrowLeft,
  Star,
} from 'lucide-react';

const SCORE_DIMENSIONS = [
  { key: 'completeness' as const, label: '资料完整性', desc: '申请材料是否齐全、格式是否规范' },
  { key: 'compliance' as const, label: '合规性审查', desc: '是否符合产业政策、申报条件' },
  { key: 'overall' as const, label: '综合印象', desc: '企业整体资质、项目基本情况评价' },
] as const;

export default function PreliminaryReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchApplicationById, doPreliminary, applications, loading } = useFundStore();
  const [opinion, setOpinion] = useState('');
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [scores, setScores] = useState<PreliminaryScores>({
    completeness: 70,
    compliance: 70,
    overall: 70,
  });

  const application = applications.find((a) => a.id === id) || null;

  useEffect(() => {
    if (id) fetchApplicationById(id);
  }, [id, fetchApplicationById]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const finalScore = useMemo(() => {
    return Math.round(((scores.completeness + scores.compliance + scores.overall) / 3) * 10) / 10;
  }, [scores]);

  const handleScoreChange = (key: keyof PreliminaryScores, value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    setScores({ ...scores, [key]: clamped });
  };

  const handlePass = async () => {
    if (!id) return;
    const finalOpinion = opinion.trim() || '资格初审通过，材料齐全，进入专家评审阶段。';
    await doPreliminary(id, {
      pass: true,
      opinion: finalOpinion,
      reviewer: '张主任',
      scores,
    });
    showToast('初审通过，申请已进入专家评审队列');
    setTimeout(() => navigate('/admin/review'), 1500);
  };

  const handleReject = () => {
    setRejectModal(true);
  };

  const confirmReject = async () => {
    if (!id) return;
    const reason = rejectReason.trim();
    if (!reason) {
      showToast('请填写驳回原因');
      return;
    }
    await doPreliminary(id, {
      pass: false,
      opinion: reason,
      reviewer: '张主任',
      scores,
    });
    setRejectModal(false);
    showToast('申请已驳回');
    setTimeout(() => navigate('/admin/review'), 1500);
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
          <h2 className="text-xl font-bold text-gray-900">资格初审</h2>
          <p className="text-sm text-gray-500">审核申请材料是否齐全、是否符合申请条件</p>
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
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {f.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {(f.size / 1024).toFixed(1)} KB · {formatDate(f.uploadedAt)}
                        </div>
                      </div>
                      <button className="px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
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
            <h3 className="text-lg font-bold text-gray-900 mb-6">初审评分工作区</h3>

            <div className="mb-5 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-300">
                  <Users className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">审核人</div>
                  <div className="font-bold text-gray-900">张主任</div>
                  <div className="text-xs text-gray-400">园区管委会</div>
                </div>
              </div>
            </div>

            <div
              className={cn(
                'rounded-xl p-5 mb-6 text-center',
                finalScore >= 60
                  ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-400 shadow-[0_0_20px_rgba(217,119,6,0.15)]'
                  : 'bg-red-50 border-2 border-red-300',
              )}
            >
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star
                  className={cn(
                    'w-4 h-4',
                    finalScore >= 60 ? 'text-amber-500' : 'text-red-400',
                  )}
                />
                <span
                  className={cn(
                    'text-xs font-semibold',
                    finalScore >= 60 ? 'text-amber-700' : 'text-red-600',
                  )}
                >
                  初审综合评分
                </span>
              </div>
              <div
                className={cn(
                  'text-5xl font-black tracking-tight mb-1',
                  finalScore >= 60 ? 'text-amber-600' : 'text-red-600',
                )}
              >
                {finalScore.toFixed(1)}
              </div>
              <div
                className={cn(
                  'text-sm font-medium',
                  finalScore >= 60 ? 'text-amber-700' : 'text-red-600',
                )}
              >
                {finalScore >= 60 ? (
                  '≥ 60 分，建议通过初审'
                ) : (
                  <>
                    <span className="font-bold">低于 60 分</span>，建议驳回
                  </>
                )}
              </div>
            </div>

            <div className="space-y-5 mb-6">
              {SCORE_DIMENSIONS.map((dim) => {
                const score = scores[dim.key];
                return (
                  <div key={dim.key}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-800">
                          {dim.label}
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
                                dim.key,
                                Number(e.target.value),
                              )
                            }
                            className="w-16 px-2 py-1 text-center text-lg font-bold text-gray-900 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400"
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
                        handleScoreChange(
                          dim.key,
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
                审核意见
                <span className="text-xs font-normal text-gray-400 ml-1">（选填，驳回必填）</span>
              </label>
              <textarea
                value={opinion}
                onChange={(e) => setOpinion(e.target.value)}
                placeholder="请填写审核意见..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            <div className="space-y-3">
              <button
                onClick={handlePass}
                className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl text-base font-bold text-white bg-success-600 hover:bg-success-700 transition-all shadow-sm hover:shadow"
              >
                <Check className="w-6 h-6" />
                通过初审
              </button>
              <button
                onClick={handleReject}
                className="w-full flex items-center justify-center gap-2 px-4 py-4 rounded-xl text-base font-bold text-white bg-danger-600 hover:bg-danger-700 transition-all shadow-sm hover:shadow"
              >
                <X className="w-6 h-6" />
                驳回
              </button>
            </div>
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
                <h3 className="text-lg font-bold text-gray-900">驳回申请</h3>
                <p className="text-sm text-gray-500">请详细说明驳回原因</p>
              </div>
            </div>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请填写驳回原因（必填）..."
              rows={4}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-danger-400 resize-none"
            />
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setRejectModal(false)}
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
