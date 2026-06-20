import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus, Building2 } from 'lucide-react';
import { useFundStore } from '@/store/useFundStore';
import { AmountDisplay } from '@/components/AmountDisplay';
import { DataTable } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { DirectionTag } from '@/components/DirectionTag';
import { formatDate, formatAmount } from '@/lib/utils';
import type { FundApplication, ApplicationStatus } from '../../../shared/types';

const ENTERPRISE_NAME = '天航智能装备有限公司';

const STATUS_ORDER: ApplicationStatus[] = [
  '待初审',
  '评审中',
  '已立项',
  '拨付中',
  '已结题',
  '已驳回',
];

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    applications,
    loading,
    setUser,
    fetchApplicationsByEnterprise,
    fetchApplications,
  } = useFundStore();

  useEffect(() => {
    setUser('enterprise', ENTERPRISE_NAME);
    fetchApplicationsByEnterprise(ENTERPRISE_NAME);
    fetchApplications();
  }, [setUser, fetchApplicationsByEnterprise, fetchApplications]);

  const stats = useMemo(() => {
    const myApps = applications.filter(
      (a) => a.enterpriseName === ENTERPRISE_NAME,
    );
    const totalCount = myApps.length;

    const statusDistribution = STATUS_ORDER.map((status) => ({
      status,
      count: myApps.filter((a) => a.status === status).length,
    }));

    const approvedAmount = myApps
      .filter((a) => ['已立项', '拨付中', '已结题'].includes(a.status))
      .reduce((sum, a) => sum + (a.approvedAmount || 0), 0);

    const disbursedAmount = myApps.reduce((sum, a) => {
      const arrivedDisbursements = (a.disbursements || []).filter(
        (d) => d.status === '已到账',
      );
      return sum + arrivedDisbursements.reduce((s, d) => s + d.amount, 0);
    }, 0);

    const recentApps = [...applications]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);

    return {
      totalCount,
      statusDistribution,
      approvedAmount,
      disbursedAmount,
      recentApps,
    };
  }, [applications]);

  const statusText = useMemo(() => {
    return stats.statusDistribution
      .filter((s) => s.count > 0)
      .map((s) => `${s.status} ${s.count}`)
      .join(' / ') || '暂无申请';
  }, [stats.statusDistribution]);

  const columns = [
    {
      key: 'id',
      title: '申请编号',
      render: (row: FundApplication) => (
        <span className="font-mono text-xs text-gray-600">{row.id}</span>
      ),
    },
    {
      key: 'enterpriseName',
      title: '企业',
      render: (row: FundApplication) => (
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{row.enterpriseName}</span>
        </div>
      ),
    },
    {
      key: 'directions',
      title: '投资方向',
      render: (row: FundApplication) => (
        <DirectionTag directions={row.directions} />
      ),
    },
    {
      key: 'requestedAmount',
      title: '申请额',
      render: (row: FundApplication) => (
        <span className="font-semibold text-gray-900">
          {formatAmount(row.requestedAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      render: (row: FundApplication) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      title: '申请时间',
      render: (row: FundApplication) => (
        <span className="text-gray-500">{formatDate(row.createdAt)}</span>
      ),
    },
  ];

  const today = new Date();
  const todayStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

  const handleRowClick = (row: FundApplication) => {
    navigate(`/enterprise/applications/${row.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                您好，{ENTERPRISE_NAME}
              </h1>
              <p className="text-white/70 text-sm mb-1">
                今日是 {todayStr}，欢迎回到企业工作台
              </p>
              <p className="text-white/60 text-xs">
                低空经济园区产业扶持基金致力于为企业提供全周期的资金支持，助力企业快速发展
              </p>
            </div>
            <button
              onClick={() => navigate('/enterprise/apply')}
              className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/90 text-primary-900 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all active:scale-[0.98]"
            >
              <FilePlus className="w-4.5 h-4.5" />
              <span>立即申请扶持资金</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AmountDisplay
          amount={stats.totalCount}
          label="我的申请总数"
          variant="primary"
          size="lg"
        />
        <div className="rounded-xl p-6 bg-white border border-gray-200">
          <div className="text-sm text-gray-600 font-medium mb-2">
            各状态分布
          </div>
          <div className="text-xl font-bold text-gray-900 mb-3">
            {statusText}
          </div>
          <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-gray-100">
            {stats.statusDistribution.map((s) => {
              const width =
                stats.totalCount > 0
                  ? (s.count / stats.totalCount) * 100
                  : 0;
              const colors: Record<ApplicationStatus, string> = {
                待初审: 'bg-warning-400',
                评审中: 'bg-info-400',
                已立项: 'bg-primary-400',
                拨付中: 'bg-accent',
                已结题: 'bg-success-400',
                已驳回: 'bg-danger-400',
              };
              return (
                <div
                  key={s.status}
                  className={colors[s.status]}
                  style={{ width: `${width}%` }}
                  title={`${s.status}: ${s.count}`}
                />
              );
            })}
          </div>
        </div>
        <AmountDisplay
          amount={stats.approvedAmount}
          label="累计获批额度"
          variant="gold"
          size="lg"
        />
        <AmountDisplay
          amount={stats.disbursedAmount}
          label="累计已到账额度"
          variant="success"
          size="lg"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900">最近申请列表</h2>
            <p className="text-xs text-gray-500 mt-0.5">显示园区内最近的 5 条申请记录</p>
          </div>
          <button
            onClick={() => navigate('/enterprise/applications')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            查看全部 →
          </button>
        </div>
        <DataTable
          columns={columns}
          data={stats.recentApps}
          onRowClick={handleRowClick}
        />
        {loading && stats.recentApps.length === 0 && (
          <div className="py-12 text-center text-gray-400 text-sm">
            加载中...
          </div>
        )}
      </div>
    </div>
  );
}
