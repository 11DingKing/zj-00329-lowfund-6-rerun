// 投资方向类型
export type InvestmentDirection = '检测能力建设' | '关键技术攻关' | '产线扩建';

// 申请状态类型
export type ApplicationStatus =
  | '待初审'
  | '评审中'
  | '已立项'
  | '拨付中'
  | '已结题'
  | '已驳回';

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

// 专家评分类型
export interface ExpertScores {
  // 技术可行性评分 0-100
  technical: number;
  // 经济可行性评分 0-100
  economic: number;
  // 团队实力评分 0-100
  team: number;
  // 风险控制评分 0-100
  risk: number;
}

// 评审记录类型
export interface ReviewRecord {
  // 评审记录唯一标识
  id: string;
  // 评审步骤名称，如：初审、专家评审、立项审批等
  stepName: string;
  // 评审人姓名
  reviewer: string;
  // 评审时间 ISO 格式
  reviewedAt: string;
  // 评审结果：通过/驳回
  result: '通过' | '驳回';
  // 评审意见
  comment: string;
  // 专家评分（仅专家评审时有值）
  scores?: ExpertScores;
  // 加权总分（仅专家评审时有值）
  weightedScore?: number;
}

// 里程碑状态类型
export type MilestoneStatus = '待启动' | '待审核' | '审核通过' | '已拨款' | '已驳回';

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
export type DisbursementStatus = '待放款' | '处理中' | '已到账' | '失败';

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
  // 当前步骤 0-5：0待初审 1初审完成 2专家评审 3立项审批 4拨付中 5已结题
  currentStep: 0 | 1 | 2 | 3 | 4 | 5;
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
}

// 基金池类型
export interface FundPool {
  // 基金总额度（元）
  totalAmount: number;
  // 已承诺额度（元）= 所有已立项项目核定金额之和
  committedAmount: number;
  // 已实际拨付额度（元）
  disbursedAmount: number;
  // 最近更新时间 ISO 格式
  updatedAt: string;
}
