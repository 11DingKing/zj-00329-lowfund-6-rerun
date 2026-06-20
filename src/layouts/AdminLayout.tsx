import { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  Coins,
  ListOrdered,
  LogOut,
  Building2,
} from 'lucide-react';
import { cn } from '../lib/utils';

const menuItems = [
  {
    path: '/admin',
    label: '仪表盘',
    icon: LayoutDashboard,
  },
  {
    path: '/admin/review',
    label: '评审工作台',
    icon: ClipboardCheck,
  },
  {
    path: '/admin/fund-pool',
    label: '基金池看板',
    icon: Coins,
  },
  {
    path: '/admin/queue',
    label: '等待队列',
    icon: ListOrdered,
  },
];

const breadcrumbMap: Record<string, string> = {
  '/admin': '仪表盘',
  '/admin/review': '评审工作台',
  '/admin/fund-pool': '基金池看板',
  '/admin/queue': '等待队列',
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutModal, setLogoutModal] = useState(false);

  const currentPath = location.pathname;

  const getBreadcrumb = () => {
    for (const key of Object.keys(breadcrumbMap)) {
      if (currentPath === key || currentPath.startsWith(key + '/')) {
        const parts = [
          { label: '管理端', path: '/admin' },
          { label: breadcrumbMap[key], path: key },
        ];
        if (currentPath !== key) {
          const sub = currentPath.replace(key, '').replace(/^\//, '').split('/')[0];
          const subMap: Record<string, string> = {
            preliminary: '资格初审',
            expert: '专家评审',
            approval: '立项核定',
          };
          if (sub && subMap[sub]) {
            parts.push({ label: subMap[sub], path: currentPath });
          } else if (currentPath.startsWith('/admin/funding/')) {
            parts.push({ label: '拨款审核', path: currentPath });
          }
        }
        return parts;
      }
    }
    return [{ label: '管理端', path: '/admin' }];
  };

  const breadcrumbs = getBreadcrumb();

  const handleLogout = () => {
    setLogoutModal(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-60 flex-shrink-0 bg-primary-900 border-r-2 border-accent/40 flex flex-col">
        <div className="p-5 border-b border-accent/20">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-6 h-6 text-accent" />
            <span
              className="font-bold text-white tracking-wider"
              style={{ fontFamily: '"Noto Serif SC", serif' }}
            >
              低空经济园区 · 管委会
            </span>
          </div>
          <p
            className="text-xs text-accent/70 ml-8"
            style={{ fontFamily: '"Noto Serif SC", serif' }}
          >
            产业扶持基金管理平台
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/admin'
                ? currentPath === '/admin'
                : currentPath === item.path || currentPath.startsWith(item.path + '/');

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-accent/20 text-accent border border-accent/40 shadow-[0_0_12px_rgba(217,119,6,0.15)]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-accent/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-accent/30 flex items-center justify-center border border-accent/50">
              <Users className="w-5 h-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">园区管理员</div>
              <div className="text-xs text-gray-400 truncate">张主任</div>
            </div>
          </div>
          <button
            onClick={() => setLogoutModal(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/5 hover:text-white border border-white/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-2 text-sm">
            {breadcrumbs.map((bc, idx) => (
              <div key={idx} className="flex items-center gap-2">
                {idx > 0 && <span className="text-gray-300">/</span>}
                {idx === breadcrumbs.length - 1 ? (
                  <span className="font-semibold text-gray-900">{bc.label}</span>
                ) : (
                  <Link to={bc.path} className="text-gray-500 hover:text-primary-600">
                    {bc.label}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </header>

        <div className="flex-1 p-6 overflow-auto">
          <Outlet />
        </div>
      </main>

      {logoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">确认退出</h3>
            <p className="text-sm text-gray-600 mb-6">确定要退出管理端登录吗？</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setLogoutModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                确认退出
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
