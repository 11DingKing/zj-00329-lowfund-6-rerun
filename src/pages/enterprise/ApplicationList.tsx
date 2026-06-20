import { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FilePlus, ChevronRight } from 'lucide-react';
import { useFundStore } from '@/store/useFundStore';
import { DataTable } from '@/components/DataTable';
import { StatusBadge } from '@/components/StatusBadge';
import { DirectionTag } from '@/components/DirectionTag';
import { formatDate, formatAmount, cn } from '@/lib/utils';
import type { FundApplication, ApplicationStatus } from '../../../shared/types';

const ENTERPRISE_NAME = '天航智能装备有限公司';

const TABS: (ApplicationStatus | '全部')[] = [
  '全部',
  '待初审',
  '评审中',
  '已立项',
  '拨付中',
  '已结题',
  '已驳回',
];

export default function ApplicationList() {
  const navigate = useNavigate();
  const { applications, loading, setUser, fetchApplicationsByEnterprise, fetchApplications } =
    useFundStore();
  const [activeTab, setActiveTab] = useState<ApplicationStatus | '全部'>('全部');

  useEffect(() => {
    setUser('enterprise', ENTERPRISE_NAME);
    fetchApplicationsByEnterprise(ENTERPRISE_NAME);
    fetchApplications();
  }, [setUser, fetchApplicationsByEnterprise, fetchApplications]);

  const filteredApplications = useMemo(() => {
    const apps = applications.filter(
      (a) => a.enterpriseName === ENTERPRISE_NAME,
    );
    if (activeTab === '全部') {
      return apps;
    }
    return apps.filter((a) => a.status === activeTab);
  }, [applications, activeTab]);

  const tabCounts = useMemo(() => {
    const myApps = applications.filter(
      (a) => a.enterpriseName === ENTERPRISE_NAME,
    );
    const counts: Record<string, number> = { 全部: myApps.length };
    TABS.forEach((tab) => {
      if (tab !== '全部') {
        counts[tab] = myApps.filter((a) => a.status === tab).length;
      }
    });
    return counts;
  }, [applications]);

  const columns = [
    {
      key: 'id',
      title: '申请编号',
      render: (row: FundApplication) => (
        <span className="font-mono text-xs text-gray-600">{row.id}</span>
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
      title: '申请额度（万元）',
      render: (row: FundApplication) => (
        <span className="font-semibold text-gray-900">
          {(row.requestedAmount / 10000).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'approvedAmount',
      title: '核定额度（万元）',
      render: (row: FundApplication) => (
        <span
          className={cn(
            'font-semibold',
            row.approvedAmount ? 'text-amber-700' : 'text-gray-300',
          )}
        >
          {row.approvedAmount
            ? (row.approvedAmount / 10000).toFixed(2)
            : '—'}
        </span>
      ),
    },
    {
      key: 'disbursedAmount',
      title: '已到账（万元）',
      render: (row: FundApplication) => {
        const disbursed = (row.disbursements || [])
          .filter((d) => d.status === '已到账')
          .reduce((sum, d) => sum + d.amount, 0);
        return (
          <span
            className={cn(
              'font-semibold',
              disbursed > 0 ? 'text-success-700' : 'text-gray-300',
            )}
          >
            {disbursed > 0 ? (disbursed / 10000).toFixed(2) : '—'}
          </span>
        );
      },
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
        <span className="text-gray-500 text-xs">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'action',
      title: '操作',
      render: (row: FundApplication) => (
        <Link
          to={`/enterprise/applications/${row.id}`}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
        >
          <span>查看详情</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ),
    },
  ];

  const handleRowClick = (row: FundApplication) => {
    navigate(`/enterprise/applications/${row.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">我的申请</h1>
          <p className="text-sm text-gray-500 mt-1">
            查看所有扶持申请记录及其审核进度
          </p>
        </div>
        <button
          onClick={() => navigate('/enterprise/apply')}
          className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-amber-600 text-primary-900 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
        >
          <FilePlus className="w-4.5 h-4.5" />
          <span>新建申请</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="border-b border-gray-100 px-2 pt-2">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all -mb-px',
                    isActive
                      ? 'border-accent text-amber-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200',
                  )}
                >
                  <span>{tab}</span>
                  <span
                    className={cn(
                      'ml-1.5 px-2 py-0.5 text-xs rounded-full',
                      isActive
                        ? 'bg-accent/20 text-amber-700'
                        : 'bg-gray-100 text-gray-500',
                    )}
                  >
                    {tabCounts[tab] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5">
          <DataTable
            columns={columns}
            data={filteredApplications}
            onRowClick={handleRowClick}
          />
          {loading && filteredApplications.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">
              加载中...
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">
            已获批总金额
          </div>
          <div className="text-2xl font-bold text-amber-700">
            {formatAmount(
              applications
                .filter(
                  (a) =>
                    a.enterpriseName === ENTERPRISE_NAME &&
                    ['已立项', '拨付中', '已结题'].includes(a.status),
                )
                .reduce((sum, a) => sum + (a.approvedAmount || 0), 0),
            )}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">
            已到账金额
          </div>
          <div className="text-2xl font-bold text-success-700">
            {formatAmount(
              applications
                .filter((a) => a.enterpriseName === ENTERPRISE_NAME)
                .reduce((sum, a) => {
                  const arrived = (a.disbursements || []).filter(
                    (d) => d.status === '已到账',
                  );
                  return sum + arrived.reduce((s, d) => s + d.amount, 0);
                }, 0),
            )}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">
            待处理申请
          </div>
          <div className="text-2xl font-bold text-primary-700">
            {
              applications.filter(
                (a) =>
                  a.enterpriseName === ENTERPRISE_NAME &&
                  ['待初审', '评审中'].includes(a.status),
              ).length
            }
            <span className="text-base text-gray-400 ml-1">件</span>
          </div>
        </div>
      </div>
    </div>
  );
}
