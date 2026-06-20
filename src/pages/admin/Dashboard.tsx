import { useEffect, useMemo } from 'react';
import { useFundStore } from '../../store/useFundStore';
import { FundPoolDashboard } from '../../components/FundPoolDashboard';
import { AmountDisplay } from '../../components/AmountDisplay';
import { cn, formatDate } from '../../lib/utils';
import {
  ClipboardCheck,
  FileCheck,
  Star,
  Gauge,
  TrendingUp,
  Clock,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  待初审: 'bg-warning-500',
  评审中: 'bg-info-500',
  已立项: 'bg-primary-500',
  拨付中: 'bg-amber-500',
  已结题: 'bg-success-500',
  已驳回: 'bg-danger-500',
};

export default function Dashboard() {
  const {
    setUser,
    fetchApplications,
    fetchFundPool,
    applications,
    fundPool,
    loading,
  } = useFundStore();

  useEffect(() => {
    setUser('admin');
    fetchApplications();
    fetchFundPool();
  }, [setUser, fetchApplications, fetchFundPool]);

  const stats = useMemo(() => {
    const total = applications.length;
    const approved = applications.filter(
      (a) => a.status === '已立项' || a.status === '拨付中',
    ).length;
    const completed = applications.filter((a) => a.status === '已结题').length;
    const passed = approved + completed;
    const passRate = total > 0 ? (passed / total) * 100 : 0;
    return { total, approved, completed, passRate };
  }, [applications]);

  const statusDistribution = useMemo(() => {
    const statuses = ['待初审', '评审中', '已立项', '拨付中', '已结题', '已驳回'];
    return statuses.map((s) => {
      const count = applications.filter((a) => a.status === s).length;
      const pct = applications.length > 0 ? (count / applications.length) * 100 : 0;
      return { status: s, count, pct };
    });
  }, [applications]);

  const recentActivities = useMemo(() => {
    const activities: {
      id: string;
      reviewer: string;
      appName: string;
      appId: string;
      action: string;
      result: string;
      time: string;
    }[] = [];

    applications.forEach((app) => {
      app.reviewRecords.forEach((r) => {
        activities.push({
          id: r.id,
          reviewer: r.reviewer,
          appName: app.enterpriseName,
          appId: app.id,
          action: r.stepName,
          result: r.result,
          time: r.reviewedAt,
        });
      });
    });

    return activities.sort((a, b) => b.time.localeCompare(a.time)).slice(0, 8);
  }, [applications]);

  return (
    <div className="space-y-6">
      {loading && (
        <div className="fixed top-4 right-4 bg-white px-4 py-2 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-600">
          加载中...
        </div>
      )}

      {fundPool && (
        <div className="rounded-2xl border-2 border-accent/40 shadow-[0_0_30px_rgba(217,119,6,0.1)] overflow-hidden card-glow">
          <FundPoolDashboard fundPool={fundPool} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.total}</div>
          <div className="text-sm text-gray-500">申请总数</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-primary-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.approved}</div>
          <div className="text-sm text-gray-500">已立项项目数</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <Star className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-amber-600 mb-1">
            {stats.passRate.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-500">通过率（已立项+已结题）</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-success-50 flex items-center justify-center">
              <Gauge className="w-5 h-5 text-success-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.completed}</div>
          <div className="text-sm text-gray-500">已结题项目数</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-gray-900">各阶段申请分布</h3>
          </div>
          <div className="space-y-4">
            {statusDistribution.map((item) => (
              <div key={item.status}>
                <div className="flex items-center justify-between mb-1.5 text-sm">
                  <span className="font-medium text-gray-700">{item.status}</span>
                  <span className="text-gray-500">
                    {item.count} 件 · {item.pct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', STATUS_COLORS[item.status])}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <Clock className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-gray-900">最近动态</h3>
          </div>
          <div className="space-y-3">
            {recentActivities.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-400">暂无动态</div>
            ) : (
              recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold',
                      act.result === '通过'
                        ? 'bg-success-100 text-success-700'
                        : 'bg-danger-100 text-danger-700',
                    )}
                  >
                    {act.reviewer.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm">
                      <span className="font-semibold text-gray-900">{act.reviewer}</span>
                      <span className="text-gray-500 mx-1">对</span>
                      <span className="font-medium text-primary-600">{act.appName}</span>
                      <span className="text-gray-500 mx-1">进行了</span>
                      <span
                        className={cn(
                          'font-semibold',
                          act.result === '通过' ? 'text-success-600' : 'text-danger-600',
                        )}
                      >
                        {act.action} {act.result}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{formatDate(act.time)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
