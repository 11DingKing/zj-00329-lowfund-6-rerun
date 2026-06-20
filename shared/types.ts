// 投资方向类型
export type InvestmentDirection = "检测能力建设" | "关键技术攻关" | "产线扩建";

// 评审阶段类型
export type ReviewStage =
  | "资格初审"
  | "专家评议"
  | "立项核额"
  | "拨付审核"
  | "结题验收";

// 申请状态类型
export type ApplicationStatus =
  | "待初审"
  | "初审通过"
  | "评审中"
  | "已立项"
  | "拨付中"
  | "已结题"
  | "已驳回"
  | "等待队列";

// 支持附件类型
export interface SupportingFile {
  // 文件唯一标识
  id: string;
  // 文件名称
  name: string;
  // 文件上传时间 ISO 格式
  uploadedAt: string;
  // 文件大小（字节）
  size: number;
  // 文件类型
  type: string;
}

// 评分维度定义
export interface BaseScores {
  // 资料完整性 0-100
  completeness?: number;
  // 合规性 0-100
  compliance?: number;
  // 综合印象分 0-100
  overall?: number;
}

// 资格初审评分类型
export interface PreliminaryScores extends BaseScores {
  completeness: number;
  compliance: number;
  overall: number;
}

// 专家评分类型
export interface ExpertScores {
  // 技术可行性评分 0-100（权重20%）
  technical: number;
  // 经济可行性评分 0-100（权重30%）
  economic: number;
  // 团队实力评分 0-100（权重20%）
  team: number;
  // 风险控制评分 0-100（权重30%）
  risk: number;
}

// 立项核额评分类型
export interface ApprovalScores extends BaseScores {
  overall: number;
  // 额度合理性 0-100
  amountRationality: number;
  // 项目优先级 0-100
  priority: number;
}

// 通用评分联合类型
export type ReviewScores = PreliminaryScores | ExpertScores | ApprovalScores;

// 评审记录类型
export interface ReviewRecord {
  // 评审记录唯一标识
  id: string;
  // 评审阶段
  stage: ReviewStage;
  // 评审步骤名称，兼容旧字段
  stepName: string;
  // 评审人姓名
  reviewer: string;
  // 评审时间 ISO 格式
  reviewedAt: string;
  // 评审结果：通过/驳回
  result: "通过" | "驳回";
  // 评审意见
  comment: string;
  // 资格初审评分
  preliminaryScores?: PreliminaryScores;
  // 专家评分及加权总分
  scores?: ExpertScores;
  weightedScore?: number;
  // 立项核额评分
  approvalScores?: ApprovalScores;
  // 通用综合得分（用于统一展示）
  finalScore?: number;
}

// 里程碑状态类型
export type MilestoneStatus =
  | "待启动"
  | "待审核"
  | "审核通过"
  | "已拨款"
  | "已驳回";

// 里程碑类型
export interface Milestone {
  // 里程碑唯一标识
  id: string;
  // 里程碑序号，从1开始
  index: number;
  // 里程碑名称
  name: string;
  // 里程碑描述
  description: string;
  // 计划完成时间 ISO 格式
  plannedDate: string;
  // 实际完成时间 ISO 格式（可选）
  completedAt?: string;
  // 该节点拨款金额（元）
  amount: number;
  // 里程碑当前状态
  status: MilestoneStatus;
  // 提交的交付物列表
  deliverables?: SupportingFile[];
  // 审核意见（审核通过或驳回时有值）
  reviewComment?: string;
}

// 拨款状态类型
export type DisbursementStatus = "待放款" | "处理中" | "已到账" | "失败";

// 拨款记录类型
export interface Disbursement {
  // 拨款记录唯一标识
  id: string;
  // 关联的里程碑ID
  milestoneId: string;
  // 拨款金额（元）
  amount: number;
  // 申请时间 ISO 格式
  requestedAt: string;
  // 放款时间 ISO 格式（可选）
  disbursedAt?: string;
  // 到账时间 ISO 格式（可选）
  arrivedAt?: string;
  // 拨款状态
  status: DisbursementStatus;
  // 交易凭证号
  transactionId?: string;
  // 失败原因（状态为失败时有值）
  failureReason?: string;
}

// 评审阶段进度状态
export interface ReviewProgress {
  // 资格初审是否已完成
  preliminaryDone: boolean;
  // 专家评议是否已完成
  expertDone: boolean;
  // 立项核额是否已完成
  approvalDone: boolean;
  // 当前所在阶段
  currentStage: ReviewStage | null;
}

// 基金申请类型
export interface FundApplication {
  // 申请唯一标识
  id: string;
  // 企业名称
  enterpriseName: string;
  // 申请人姓名
  applicant: string;
  // 联系电话
  contactPhone: string;
  // 投资方向列表，支持多方向
  directions: InvestmentDirection[];
  // 申请金额（元）
  requestedAmount: number;
  // 资金用途说明
  usageDescription: string;
  // 支撑材料文件列表
  supportingFiles: SupportingFile[];
  // 当前申请状态
  status: ApplicationStatus;
  // 创建时间 ISO 格式
  createdAt: string;
  // 当前步骤 0-6：0待初审 1初审通过 2专家评议 3立项核额 4已立项 5拨付中 6已结题
  currentStep: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  // 评审进度
  reviewProgress: ReviewProgress;
  // 评审记录列表
  reviewRecords: ReviewRecord[];
  // 核定金额（元），已立项及以后状态有值
  approvedAmount?: number;
  // 里程碑列表，已立项及以后状态有值
  milestones?: Milestone[];
  // 拨款记录列表，拨付中有值
  disbursements?: Disbursement[];
  // 驳回原因，驳回时有值
  rejectionReason?: string;
  // 是否在排队队列中
  inQueue?: boolean;
  // 队列中位置，inQueue=true时有值
  queuePosition?: number;
  // 进入等待队列时间
  queuedAt?: string;
}

// 基金池类型
export interface FundPool {
  // 基金总额度（元）
  totalAmount: number;
  // 已立项锁定额度（元）= 所有已立项但尚未结题项目的核定金额之和
  committedAmount: number;
  // 已实际拨付额度（元）= 所有已到账的拨款记录金额之和
  disbursedAmount: number;
  // 等待队列占用预估额度
  queuedReservedAmount: number;
  // 最近更新时间 ISO 格式
  updatedAt: string;
}

// 基金池计算结果扩展
export interface FundPoolCalculated extends FundPool {
  // 当前可用额度 = 总额度 - 已锁定额度
  availableAmount: number;
  // 剩余待拨付额度 = 已锁定额度 - 已实际拨付额度
  remainingToDisburse: number;
  // 使用率百分比
  usageRate: number;
}
