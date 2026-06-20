import { useNavigate } from 'react-router-dom';
import { Building2, Users, Coins, Shield, ArrowRight, Plane, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFundStore } from '@/store/useFundStore';
import { formatAmount } from '@/lib/utils';

export default function Home() {
  const navigate = useNavigate();
  const { fetchFundPool, fundPool } = useFundStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    fetchFundPool();
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, [fetchFundPool]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accent/10 blur-3xl animate-pulse-glow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary-500/20 blur-3xl animate-pulse-glow" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-accent/5 blur-3xl"></div>
        {/* 网格纹理 */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(201,169,98,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,169,98,0.5) 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}></div>
      </div>

      {/* 顶部导航条 */}
      <div className="relative z-10 px-10 py-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent to-accent-700 flex items-center justify-center shadow-lg shadow-accent/30">
            <Plane className="w-6 h-6 text-primary-900" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-white tracking-wide">低空经济园区</h1>
            <p className="text-xs text-white/60 tracking-wider">LOW-ALTITUDE ECONOMY PARK</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
            <Coins className="w-4 h-4 text-accent" />
            <span className="text-sm text-white/80">基金规模</span>
            <span className="font-serif text-accent font-bold">¥ 5 亿</span>
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm">
            <Wallet className="w-4 h-4 text-success-400" />
            <span className="text-sm text-white/80">剩余可用</span>
            <span className="font-serif text-success-400 font-bold">
              {fundPool ? formatAmount(fundPool.availableAmount) : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="relative z-10 px-6 md:px-10 lg:px-20 py-16 flex flex-col items-center">
        {/* Hero 标题 */}
        <div className={`text-center max-w-4xl transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/30 mb-6">
            <Shield className="w-4 h-4 text-accent" />
            <span className="text-sm text-accent font-medium tracking-wider">产业扶持基金管理系统</span>
          </div>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            助力低空经济腾飞
            <br />
            <span className="bg-gradient-to-r from-accent via-amber-400 to-accent-500 bg-clip-text text-transparent">
              五亿扶持基金 · 精准赋能企业
            </span>
          </h2>
          <p className="text-lg text-white/70 max-w-2xl mx-auto leading-relaxed mb-12">
            面向园区企业提供<span className="text-accent font-medium">检测能力建设</span>、
            <span className="text-accent font-medium">关键技术攻关</span>、
            <span className="text-accent font-medium">产线扩建</span>三大方向的资金扶持，
            全流程线上管理、留痕可追溯、账务公开透明
          </p>
        </div>

        {/* 角色入口卡片 */}
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 mt-4">
          {/* 企业端 */}
          <button
            onClick={() => navigate('/enterprise')}
            className={`group relative overflow-hidden rounded-2xl bg-white/[0.03] border-2 border-white/10 backdrop-blur-xl p-8 text-left transition-all duration-500 hover:border-accent/50 hover:bg-white/[0.06] hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent/20 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            style={{ transitionDelay: '150ms' }}
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-accent/20 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative">
              <div className="flex items-start justify-between mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 border border-white/10 flex items-center justify-center shadow-lg group-hover:shadow-accent/30 transition-all duration-500 group-hover:scale-110">
                  <Building2 className="w-8 h-8 text-white" strokeWidth={2} />
                </div>
                <ArrowRight className="w-6 h-6 text-white/30 group-hover:text-accent group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-white mb-3 group-hover:text-accent transition-colors duration-300">
                企业工作台
              </h3>
              <p className="text-white/60 leading-relaxed mb-8">
                园区企业登录入口，提交扶持申请、上传佐证材料、实时追踪审批进度、查看每笔拨款到账记录
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">申请扶持</span>
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">进度追踪</span>
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">拨款到账</span>
              </div>
            </div>
          </button>

          {/* 管理端 */}
          <button
            onClick={() => navigate('/admin')}
            className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent/10 via-white/[0.03] to-white/[0.02] border-2 border-accent/30 backdrop-blur-xl p-8 text-left transition-all duration-500 hover:border-accent hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent/30 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            style={{ transitionDelay: '300ms' }}
          >
            <div className="absolute top-0 right-0 w-56 h-56 bg-gradient-to-bl from-accent/30 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative">
              <div className="flex items-start justify-between mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-amber-600 border border-accent/30 flex items-center justify-center shadow-lg shadow-accent/40 group-hover:scale-110 transition-all duration-500">
                  <Users className="w-8 h-8 text-primary-950" strokeWidth={2.2} />
                </div>
                <ArrowRight className="w-6 h-6 text-accent/70 group-hover:text-accent group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-white mb-3 group-hover:text-accent transition-colors duration-300">
                管委会管理端
                <span className="ml-2 inline-block px-2 py-0.5 text-[10px] font-sans font-medium rounded bg-accent/20 text-accent border border-accent/40 align-middle">
                  授权访问
                </span>
              </h3>
              <p className="text-white/70 leading-relaxed mb-8">
                园区管委会登录入口，三道关卡评审（初审/专家/立项）、里程碑拨款审核、五亿基金池实时管控、账务全留痕
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-xs text-accent">资格初审</span>
                <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-xs text-accent">专家打分</span>
                <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-xs text-accent">额度核定</span>
                <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-xs text-accent">拨款审核</span>
              </div>
            </div>
          </button>
        </div>

        {/* 底部数据统计 */}
        <div className={`w-full max-w-5xl mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '500ms' }}>
          {[
            { label: '基金总规模', value: '¥ 500,000,000', highlight: true },
            { label: '扶持方向', value: '3 大方向', highlight: false },
            { label: '审批关卡', value: '3 道关卡', highlight: false },
            { label: '全流程留痕', value: '100% 追溯', highlight: false },
          ].map((item, i) => (
            <div key={i} className="rounded-xl bg-white/[0.03] border border-white/10 backdrop-blur-sm px-5 py-4 text-center hover:bg-white/[0.06] transition-colors">
              <div className={`font-serif text-lg font-bold mb-1 ${item.highlight ? 'text-accent' : 'text-white'}`}>
                {item.value}
              </div>
              <div className="text-xs text-white/50 tracking-wide">{item.label}</div>
            </div>
          ))}
        </div>

        {/* 页脚 */}
        <div className={`mt-20 text-center text-xs text-white/40 transition-opacity duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '700ms' }}>
          <p>© 2025 低空经济园区管委会 · 产业扶持基金管理平台 · 全流程线上化 · 数据可追溯</p>
        </div>
      </div>
    </div>
  );
}
