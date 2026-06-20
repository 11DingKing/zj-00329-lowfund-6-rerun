import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ExpertScores, ApplicationStatus, InvestmentDirection } from '../../shared/types';

/**
 * 合并 Tailwind CSS 类名，处理冲突
 * @param inputs - 任意数量的类名值（字符串、数组、对象等）
 * @returns 合并后的类名字符串
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * 格式化金额，自动转换单位并保留两位小数
 * @param amountYuan - 金额（单位：元）
 * @returns 格式化后的金额字符串，带中文单位
 * @example
 * formatAmount(12000) => "1.20万元"
 * formatAmount(120000000) => "1.20亿元"
 * formatAmount(500) => "500.00元"
 */
export function formatAmount(amountYuan: number): string {
  if (amountYuan >= 100000000) {
    // 1亿元及以上，以亿元为单位
    const yi = amountYuan / 100000000;
    return `${yi.toFixed(2)}亿元`;
  } else if (amountYuan >= 10000) {
    // 1万元及以上，以万元为单位
    const wan = amountYuan / 10000;
    return `${wan.toFixed(2)}万元`;
  } else {
    // 小于1万元，以元为单位
    return `${amountYuan.toFixed(2)}元`;
  }
}

/**
 * 格式化 ISO 日期时间字符串为 YYYY-MM-DD HH:mm 格式
 * @param isoString - ISO 格式的日期时间字符串
 * @returns 格式化后的日期时间字符串
 * @example
 * formatDate('2025-06-18T14:30:00Z') => "2025-06-18 14:30"
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);

  // 提取各部分并补零
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 生成带前缀的唯一ID
 * @param prefix - ID前缀，如 'APP'、'FILE' 等
 * @returns 带前缀的唯一ID字符串
 * @example
 * generateId('APP') => "APP-20250618-abc123def456"
 */
export function generateId(prefix: string): string {
  const now = new Date();
  // 日期部分：YYYYMMDD
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  // 随机部分：12位十六进制字符
  const randomPart = Math.random().toString(16).slice(2, 14).padEnd(12, '0');
  return `${prefix}-${datePart}-${randomPart}`;
}

/**
 * 计算专家评分加权总分
 * 权重：技术0.2 + 经济0.3 + 团队0.2 + 风险0.3
 * @param scores - 专家评分对象
 * @returns 加权总分，保留1位小数
 * @example
 * calculateWeightedScore({ technical: 90, economic: 85, team: 88, risk: 80 }) => 84.9
 */
export function calculateWeightedScore(scores: ExpertScores): number {
  const weighted =
    scores.technical * 0.2 +
    scores.economic * 0.3 +
    scores.team * 0.2 +
    scores.risk * 0.3;
  return Math.round(weighted * 10) / 10;
}

/**
 * 根据申请状态返回对应的 Tailwind 颜色类
 * @param status - 申请状态
 * @returns 包含背景色、文字色、边框色的 Tailwind 类名字符串
 */
export function getStatusColor(status: ApplicationStatus): string {
  switch (status) {
    case '待初审':
      return 'bg-warning-50 text-warning-700 border-warning-200';
    case '评审中':
      return 'bg-info-50 text-info-700 border-info-200';
    case '已立项':
      return 'bg-primary-50 text-primary-700 border-primary-200';
    case '拨付中':
      return 'bg-accent/10 text-[#8a723d] border-accent/30';
    case '已结题':
      return 'bg-success-50 text-success-700 border-success-200';
    case '已驳回':
      return 'bg-danger-50 text-danger-700 border-danger-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
}

/**
 * 根据投资方向返回对应的 Lucide 图标名称
 * @param direction - 投资方向
 * @returns Lucide React 图标组件名（字符串形式）
 */
export function getDirectionIcon(direction: InvestmentDirection): 'Microscope' | 'Flask2' | 'Factory' {
  switch (direction) {
    case '检测能力建设':
      return 'Microscope';
    case '关键技术攻关':
      return 'Flask2';
    case '产线扩建':
      return 'Factory';
    default:
      return 'Microscope';
  }
}
