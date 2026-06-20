import { ReactNode } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus,
  List,
  Building2,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EnterpriseLayoutProps {
  children: ReactNode;
}

interface MenuItem {
  label: string;
  icon: typeof LayoutDashboard;
  path: string;
}

const menuItems: MenuItem[] = [
  { label: '仪表盘', icon: LayoutDashboard, path: '/enterprise' },
  { label: '新建申请', icon: FilePlus, path: '/enterprise/apply' },
  { label: '我的申请', icon: List, path: '/enterprise/applications' },
];

function getBreadcrumb(pathname: string): { label: string; items: string[] } {
  if (pathname === '/enterprise') {
    return { label: '仪表盘', items: ['企业工作台', '仪表盘'] };
  }
  if (pathname.startsWith('/enterprise/apply')) {
    return { label: '新建申请', items: ['企业工作台', '新建申请'] };
  }
  if (pathname === '/enterprise/applications') {
    return { label: '我的申请', items: ['企业工作台', '我的申请'] };
  }
  if (pathname.startsWith('/enterprise/applications/')) {
    const id = pathname.split('/').pop() || '';
    return { label: `申请详情 ${id}`, items: ['企业工作台', '我的申请', '申请详情'] };
  }
  return { label: '企业工作台', items: ['企业工作台'] };
}

export default function EnterpriseLayout({ children }: EnterpriseLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const breadcrumb = getBreadcrumb(location.pathname);

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-60 flex-shrink-0 bg-gradient-to-b from-primary-800 to-primary-900 text-white flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-lg bg-accent/90 flex items-center justify-center shadow-lg">
              <LayoutDashboard className="w-5 h-5 text-primary-900" />
            </div>
            <div>
              <div
                className="text-accent font-bold text-[15px] leading-tight"
                style={{ fontFamily: '"Noto Serif SC", serif' }}
              >
                低空经济园区
              </div>
              <div
                className="text-accent/80 text-xs leading-tight"
                style={{ fontFamily: '"Noto Serif SC", serif' }}
              >
                · 产业扶持基金
              </div>
            </div>
          </div>
          <div className="mt-3 text-white/70 text-xs font-medium">企业工作台</div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/enterprise'
                ? location.pathname === '/enterprise'
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'text-white/80 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-amber-600 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-white truncate">
                天航智能装备有限公司
              </div>
              <div className="text-xs text-white/50">企业用户</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white/70 hover:bg-white/5 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <div className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center">
          <div className="flex items-center gap-2 text-sm">
            {breadcrumb.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span
                  className={cn(
                    idx === breadcrumb.items.length - 1
                      ? 'text-gray-900 font-semibold'
                      : 'text-gray-500',
                  )}
                >
                  {item}
                </span>
                {idx < breadcrumb.items.length - 1 && (
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 overflow-auto">{children}</div>
      </main>
    </div>
  );
}
