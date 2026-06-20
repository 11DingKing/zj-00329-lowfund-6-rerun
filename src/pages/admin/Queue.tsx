import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFundStore } from '../../store/useFundStore';
import { DirectionTag } from '../../components/DirectionTag';
import { cn, formatAmount } from '../../lib/utils';
import type { FundApplication } from '../../../shared/types';
import {
  Building2,
  Coins,
  ListOrdered,
  ArrowRight,
  X,
  RefreshCw,
  Check,
  AlertTriangle,
} from 'lucide-react';

export default function Queue() {
  const navigate = useNavigate();
  const { fetchApplications, fetchFundPool, processQueue, applications, loading } = useFundStore();
  const [cancelModal, setCancelModal] = useState<FundApplication | null>(null);
  const [resultModal, setResultModal] = useState<{
    processed: number;
    failed: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
    fetchFundPool();
  }, [fetchApplications, fetchFundPool]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const queueList = useMemo(() => {
    return applications
      .filter((a) => a.inQueue && a.queuePosition !== undefined)
      .sort((a, b) => (a.queuePosition ?? 0) - (b.queuePosition ?? 0));
  }, [applications]);

  const handleProcessQueue = async () => {
    await processQueue();
    await fetchApplications();
    await fetchFundPool();
    const beforeCount = queueList.length;
    const afterCount = applications.filter((a) => a.inQueue).length;
    setResultModal({
      processed: beforeCount - afterCount,
      failed: 0,
    });
  };

  const handleReapprove = (app: FundApplication) => {
    navigate(`/admin/review/approval/${app.id}`);
  };

  const handleCancelQueue = (app: FundApplication) => {
    setCancelModal(app);
  };

  const confirmCancel = () => {
    showToast('已取消排队（演示）');
    setCancelModal(null);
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

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ListOrdered className="w-6 h-6 text-amber-500" />
            等待队列管理
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            因基金余额不足暂未立项的申请，共{' '}
            <span className="font-semibold text-amber-600">{queueList.length}</span> 项在排队
          </p>
        </div>
        <button
          onClick={handleProcessQueue}
          disabled={queueList.length === 0}
          className={cn(
            'inline-flex items-center gap-2 px-5 py-3 rounded-xl text-base font-bold transition-all',
            queueList.length === 0
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm hover:shadow hover:from-amber-600 hover:to-amber-700',
          )}
        >
          <RefreshCw className="w-5 h-5" />
          尝试处理队列（释放余额后自动匹配）
        </button>
      </div>

      <div
        className={cn(
          'rounded-xl p-5 border-2',
          queueList.length > 0
            ? 'bg-amber-50 border-amber-200'
            : 'bg-gray-50 border-gray-200',
        )}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className={cn(
              'w-5 h-5 mt-0.5 flex-shrink-0',
              queueList.length > 0 ? 'text-amber-500' : 'text-gray-400',
            )}
          />
          <div className="text-sm">
            <div
              className={cn(
                'font-semibold mb-1',
                queueList.length > 0 ? 'text-amber-800' : 'text-gray-600',
              )}
            >
              队列中的申请
            </div>
            <div
              className={cn(
                queueList.length > 0 ? 'text-amber-700' : 'text-gray-500',
              )}
            >
              {queueList.length > 0
                ? '以下申请已通过全部评审流程，但因当前基金池可用额度不足，暂无法完成立项。待有项目结题释放额度或基金池补充后，将按排队顺序依次自动匹配立项。管理员也可手动调整核定额度以加快出队。'
                : '暂无排队中的申请，基金池额度充足，所有通过评审的项目均可正常立项。'}
            </div>
          </div>
        </div>
      </div>

      {queueList.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center shadow-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-success-50 flex items-center justify-center">
            <Check className="w-10 h-10 text-success-500" />
          </div>
          <div className="text-xl font-bold text-gray-800 mb-1">队列为空</div>
          <div className="text-sm text-gray-500">
            当前没有因余额不足而排队的申请
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {queueList.map((app) => (
            <QueueCard
              key={app.id}
              application={app}
              onReapprove={() => handleReapprove(app)}
              onCancel={() => handleCancelQueue(app)}
            />
          ))}
        </div>
      )}

      {cancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[420px] shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-warning-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-warning-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">取消排队</h3>
                <p className="text-sm text-gray-500">确认后该申请将退出等待队列</p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl mb-5">
              <div className="text-sm font-medium text-gray-900 mb-1">
                {cancelModal.enterpriseName}
              </div>
              <div className="text-xs text-gray-500">
                核定额 {formatAmount(cancelModal.approvedAmount ?? 0)} · 当前第{' '}
                {cancelModal.queuePosition} 位
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setCancelModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={confirmCancel}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-danger-600 hover:bg-danger-700"
              >
                确认取消排队
              </button>
            </div>
          </div>
        </div>
      )}

      {resultModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[400px] shadow-2xl text-center">
            <div
              className={cn(
                'w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center',
                resultModal.processed > 0
                  ? 'bg-success-100'
                  : 'bg-gray-100',
              )}
            >
              {resultModal.processed > 0 ? (
                <Check className="w-8 h-8 text-success-600" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-gray-500" />
              )}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">队列处理完成</h3>
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
                <span className="text-gray-600">成功出队立项</span>
                <span className="font-bold text-success-700">{resultModal.processed} 项</span>
              </div>
              {resultModal.failed > 0 && (
                <div className="flex items-center justify-between p-3 bg-danger-50 rounded-lg">
                  <span className="text-gray-600">处理失败</span>
                  <span className="font-bold text-danger-700">{resultModal.failed} 项</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setResultModal(null)}
              className="w-full px-4 py-3 rounded-xl text-base font-bold text-white bg-primary-600 hover:bg-primary-700"
            >
              确定
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface QueueCardProps {
  application: FundApplication;
  onReapprove: () => void;
  onCancel: () => void;
}

function QueueCard({ application, onReapprove, onCancel }: QueueCardProps) {
  const pos = application.queuePosition ?? 0;
  const isTop3 = pos <= 3;

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border-2 p-6 shadow-sm transition-all hover:shadow-md',
        isTop3 ? 'border-amber-300' : 'border-gray-200',
      )}
    >
      <div className="flex items-start gap-5 flex-wrap">
        <div
          className={cn(
            'w-16 h-16 rounded-xl flex flex-col items-center justify-center flex-shrink-0',
            pos === 1
              ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.3)]'
              : pos === 2
              ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white'
              : pos === 3
              ? 'bg-gradient-to-br from-orange-300 to-orange-500 text-white'
              : 'bg-gray-100 text-gray-500',
          )}
        >
          <div className="text-2xl font-black leading-none">#{pos}</div>
          <div className="text-[10px] mt-0.5 opacity-80">排队位</div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-5 h-5 text-primary-600" />
                <h3 className="text-lg font-bold text-gray-900">
                  {application.enterpriseName}
                </h3>
              </div>
              <p className="text-xs text-gray-400 ml-7">申请编号：{application.id}</p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-bold',
                  isTop3
                    ? 'bg-amber-100 text-amber-700 border border-amber-200'
                    : 'bg-gray-100 text-gray-600',
                )}
              >
                第 {pos} 位
              </span>
            </div>
          </div>

          <div className="mb-3 ml-7">
            <DirectionTag directions={application.directions} />
          </div>

          <div className="ml-7 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Coins className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div>
                <div className="text-xs text-gray-500">申请额</div>
                <div className="font-semibold text-gray-900">
                  {formatAmount(application.requestedAmount)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <ArrowRight className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <div>
                <div className="text-xs text-amber-700">核定额（待拨）</div>
                <div className="font-bold text-amber-700">
                  {formatAmount(application.approvedAmount ?? 0)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 w-full md:w-auto">
          <button
            onClick={onReapprove}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            重新核定额度
          </button>
          <button
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-danger-700 bg-danger-50 border border-danger-200 hover:bg-danger-100 transition-colors"
          >
            <X className="w-4 h-4" />
            取消排队
          </button>
        </div>
      </div>
    </div>
  );
}
