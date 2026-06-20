import type {
  FundApplication,
  FundPool,
  SupportingFile,
  ReviewRecord,
  Milestone,
  Disbursement,
  ExpertScores,
  PreliminaryScores,
  ApprovalScores,
  ReviewProgress,
} from './types';

// 生成支撑材料文件
function createSupportingFiles(files: Array<{ id: string; name: string; size: number; type: string; uploadedAt: string }>): SupportingFile[] {
  return files.map((f) => ({
    id: f.id,
    name: f.name,
    size: f.size,
    type: f.type,
    uploadedAt: f.uploadedAt,
  }));
}

// APP001: 星空航空器制造有限公司 - 已结题
const app001: FundApplication = {
  id: 'APP001',
  enterpriseName: '星空航空器制造有限公司',
  applicant: '李明远',
  contactPhone: '13800138001',
  directions: ['检测能力建设'],
  requestedAmount: 98000000,
  usageDescription:
    '建设国家级航空器零部件检测中心，采购高精度三坐标测量机、疲劳试验机、无损检测设备等核心检测装备，提升检测能力覆盖从材料到整机的全链条验证。',
  supportingFiles: createSupportingFiles([
    { id: 'F001', name: '营业执照.pdf', size: 2450000, type: 'application/pdf', uploadedAt: '2024-03-01T09:30:00Z',
    { id: 'F002', name: '项目可行性研究报告.pdf', size: 8920000, type: 'application/pdf', uploadedAt: '2024-03-01T09:32:00Z',
    { id: 'F003', name: '设备采购清单.xlsx', size: 156000, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2024-03-01T09:35:00Z',
    { id: 'F004', name: '财务审计报告2023.pdf', size: 3200000, type: 'application/pdf', uploadedAt: '2024-03-01T09:38:00Z',
  ]),
  status: '已结题',
  createdAt: '2024-03-01T09:30:00Z',
  currentStep: 6,
  reviewProgress: {
    preliminaryDone: true,
    expertDone: true,
    approvalDone: true,
    currentStage: null,
  },
  reviewRecords: [
    {
      id: 'R001',
      stage: '资格初审',
      stepName: '资格初审',
      reviewer: '张主任',
      reviewedAt: '2024-03-05T14:20:00Z',
      result: '通过',
      comment:
        '申请材料齐全，企业资质符合要求，检测能力建设方向符合产业政策，同意进入专家评审环节。',
      preliminaryScores: { completeness: 95, compliance: 92, overall: 93,
      finalScore: 93.3,
    },
    {
      id: 'R002',
      stage: '专家评议',
      stepName: '专家评议',
      reviewer: '王教授、陈总工、刘研究员',
      reviewedAt: '2024-03-18T10:00:00Z',
      result: '通过',
      comment:
        '项目技术方案先进，设备选型合理，经济效益分析详实，团队经验丰富，风险可控。综合评分优秀，建议立项。',
      scores: { technical: 92, economic: 88, team: 90, risk: 85 },
      weightedScore: 88.3,
      finalScore: 88.3,
    },
    {
      id: 'R003',
      stage: '立项核额',
      stepName: '立项核额',
      reviewer: '基金管委会',
      reviewedAt: '2024-03-28T15:30:00Z',
      result: '通过',
      comment: '经管委会审议，同意立项，核定资助金额9000万元，分4个里程碑拨付。',
      approvalScores: { overall: 90, amountRationality: 88, priority: 92,
      finalScore: 90.0,
    },
    {
      id: 'R004',
      stage: '结题验收',
      stepName: '结题验收',
      reviewer: '验收专家组',
      reviewedAt: '2025-12-10T09:00:00Z',
      result: '通过',
      comment:
        '项目建设内容全部完成，检测设备到位并投入使用，检测能力达到预期目标，同意结题验收。',
      finalScore: 95.0,
    },
  ],
  approvedAmount: 90000000,
  milestones: [
    {
      id: 'MS001-1',
      index: 1,
      name: '项目启动与场地改造',
      description: '完成检测中心场地规划与改造，核心设备采购合同签订',
      plannedDate: '2024-06-30T00:00:00Z',
      completedAt: '2024-06-25T00:00:00Z',
      amount: 22500000,
      status: '已拨款',
      deliverables: createSupportingFiles([
        { id: 'D001', name: '场地改造验收报告.pdf', size: 1800000, type: 'application/pdf', uploadedAt: '2024-06-26T10:00:00Z',
        { id: 'D002', name: '设备采购合同扫描件.pdf', size: 4500000, type: 'application/pdf', uploadedAt: '2024-06-26T10:05:00Z',
      ]),
      reviewComment: '里程碑完成情况良好，同意拨款。',
    },
    {
      id: 'MS001-2',
      index: 2,
      name: '核心设备到货安装',
      description: '三坐标测量机、疲劳试验机等核心设备到货、安装、调试',
      plannedDate: '2024-12-31T00:00:00Z',
      completedAt: '2024-12-20T00:00:00Z',
      amount: 22500000,
      status: '已拨款',
      deliverables: createSupportingFiles([
        { id: 'D003', name: '设备到货验收单.pdf', size: 890000, type: 'application/pdf', uploadedAt: '2024-12-21T14:00:00Z',
        { id: 'D004', name: '安装调试报告.pdf', size: 2300000, type: 'application/pdf', uploadedAt: '2024-12-21T14:05:00Z',
      ]),
      reviewComment: '设备安装调试合格，同意拨款。',
    },
    {
      id: 'MS001-3',
      index: 3,
      name: '人员培训与试运行',
      description: '检测人员培训完成，检测中心试运行3个月，形成质量体系文件',
      plannedDate: '2025-06-30T00:00:00Z',
      completedAt: '2025-06-15T00:00:00Z',
      amount: 22500000,
      status: '已拨款',
      deliverables: createSupportingFiles([
        { id: 'D005', name: '培训记录与考核成绩.pdf', size: 1200000, type: 'application/pdf', uploadedAt: '2025-06-16T09:00:00Z',
        { id: 'D006', name: '质量手册与程序文件.pdf', size: 3400000, type: 'application/pdf', uploadedAt: '2025-06-16T09:05:00Z',
        { id: 'D007', name: '试运行报告.pdf', size: 2800000, type: 'application/pdf', uploadedAt: '2025-06-16T09:10:00Z',
      ]),
      reviewComment: '试运行效果良好，质量体系完善，同意拨款。',
    },
    {
      id: 'MS001-4',
      index: 4,
      name: '验收与资质认证',
      description: '完成CNAS认证或等效资质认证，项目验收',
      plannedDate: '2025-12-31T00:00:00Z',
      completedAt: '2025-12-05T00:00:00Z',
      amount: 22500000,
      status: '已拨款',
      deliverables: createSupportingFiles([
        { id: 'D008', name: 'CNAS认可证书.pdf', size: 670000, type: 'application/pdf', uploadedAt: '2025-12-06T11:00:00Z',
        { id: 'D009', name: '项目总结报告.pdf', size: 5200000, type: 'application/pdf', uploadedAt: '2025-12-06T11:05:00Z',
      ]),
      reviewComment: '项目圆满完成，取得CNAS认证，同意拨款并结题。',
    },
  ],
  disbursements: [
    {
      id: 'DIS001-1',
      milestoneId: 'MS001-1',
      amount: 22500000,
      requestedAt: '2024-07-01T09:00:00Z',
      disbursedAt: '2024-07-03T10:30:00Z',
      arrivedAt: '2024-07-03T14:00:00Z',
      status: '已到账',
      transactionId: 'TXN20240703001',
    },
    {
      id: 'DIS001-2',
      milestoneId: 'MS001-2',
      amount: 22500000,
      requestedAt: '2024-12-25T09:00:00Z',
      disbursedAt: '2024-12-27T10:15:00Z',
      arrivedAt: '2024-12-27T13:45:00Z',
      status: '已到账',
      transactionId: 'TXN20241227001',
    },
    {
      id: 'DIS001-3',
      milestoneId: 'MS001-3',
      amount: 22500000,
      requestedAt: '2025-06-20T09:00:00Z',
      disbursedAt: '2025-06-23T09:45:00Z',
      arrivedAt: '2025-06-23T13:20:00Z',
      status: '已到账',
      transactionId: 'TXN20250623001',
    },
    {
      id: 'DIS001-4',
      milestoneId: 'MS001-4',
      amount: 22500000,
      requestedAt: '2025-12-15T09:00:00Z',
      disbursedAt: '2025-12-18T11:00:00Z',
      arrivedAt: '2025-12-18T14:30:00Z',
      status: '已到账',
      transactionId: 'TXN20251218001',
    },
  ],
};

// APP002: 天航智能装备有限公司 - 拨付中
const app002: FundApplication = {
  id: 'APP002',
  enterpriseName: '天航智能装备有限公司',
  applicant: '王建国',
  contactPhone: '13900139002',
  directions: ['产线扩建'],
  requestedAmount: 80000000,
  usageDescription:
    '扩建航空智能装备生产线，新增工业机器人80台，建设柔性装配线2条，形成年产500套航空精密结构件的产能。',
  supportingFiles: createSupportingFiles([
    { id: 'F005', name: '营业执照.pdf', size: 2100000, type: 'application/pdf', uploadedAt: '2025-01-10T10:00:00Z',
    { id: 'F006', name: '项目建议书.pdf', size: 6500000, type: 'application/pdf', uploadedAt: '2025-01-10T10:03:00Z',
    { id: 'F007', name: '环评批复.pdf', size: 980000, type: 'application/pdf', uploadedAt: '2025-01-10T10:06:00Z',
  ]),
  status: '拨付中',
  createdAt: '2025-01-10T10:00:00Z',
  currentStep: 5,
  reviewProgress: {
    preliminaryDone: true,
    expertDone: true,
    approvalDone: true,
    currentStage: null,
  },
  reviewRecords: [
    {
      id: 'R005',
      stage: '资格初审',
      stepName: '资格初审',
      reviewer: '李处长',
      reviewedAt: '2025-01-18T15:00:00Z',
      result: '通过',
      comment: '材料齐全，产线扩建方向符合产业升级政策，企业经营状况良好。',
      preliminaryScores: { completeness: 90, compliance: 88, overall: 89,
      finalScore: 89.0,
    },
    {
      id: 'R006',
      stage: '专家评议',
      stepName: '专家评议',
      reviewer: '赵研究员、钱高工、孙教授',
      reviewedAt: '2025-02-10T10:00:00Z',
      result: '通过',
      comment: '产能规划合理，设备选型先进，市场前景良好，建议立项支持。',
      scores: { technical: 87, economic: 91, team: 84, risk: 82,
      weightedScore: 86.5,
      finalScore: 86.5,
    },
    {
      id: 'R007',
      stage: '立项核额',
      stepName: '立项核额',
      reviewer: '基金管委会',
      reviewedAt: '2025-02-25T16:00:00Z',
      result: '通过',
      comment: '同意立项，核定资助金额6500万元，分4个里程碑拨付。',
      approvalScores: { overall: 85, amountRationality: 86, priority: 84,
      finalScore: 85.0,
    },
  ],
  approvedAmount: 65000000,
  milestones: [
    {
      id: 'MS002-1',
      index: 1,
      name: '产线基础建设',
      description: '厂房改造完成，主要设备采购合同签订',
      plannedDate: '2025-05-31T00:00:00Z',
      completedAt: '2025-05-28T00:00:00Z',
      amount: 20000000,
      status: '已拨款',
      deliverables: createSupportingFiles([
        { id: 'D010', name: '厂房改造竣工验收单.pdf', size: 1500000, type: 'application/pdf', uploadedAt: '2025-05-29T09:00:00Z',
      ]),
      reviewComment: '按计划完成，同意拨款。',
    },
    {
      id: 'MS002-2',
      index: 2,
      name: '设备到货安装',
      description: '工业机器人、柔性装配线到货安装调试',
      plannedDate: '2025-09-30T00:00:00Z',
      amount: 15000000,
      status: '待审核',
      deliverables: createSupportingFiles([
        { id: 'D011', name: '设备到货清单.pdf', size: 560000, type: 'application/pdf', uploadedAt: '2025-06-18T14:00:00Z',
      ]),
    },
    {
      id: 'MS002-3',
      index: 3,
      name: '试生产与工艺优化',
      description: '生产线试生产3个月，工艺参数优化达到设计产能80%',
      plannedDate: '2025-12-31T00:00:00Z',
      amount: 15000000,
      status: '待启动',
    },
    {
      id: 'MS002-4',
      index: 4,
      name: '竣工验收与达产',
      description: '项目竣工验收，产能达到设计目标',
      plannedDate: '2026-03-31T00:00:00Z',
      amount: 15000000,
      status: '待启动',
    },
  ],
  disbursements: [
    {
      id: 'DIS002-1',
      milestoneId: 'MS002-1',
      amount: 20000000,
      requestedAt: '2025-06-02T09:00:00Z',
      disbursedAt: '2025-06-05T10:00:00Z',
      arrivedAt: '2025-06-05T13:30:00Z',
      status: '已到账',
      transactionId: 'TXN20250605002',
    },
  ],
};

// APP003: 翼翔无人机科技有限公司 - 已立项
const app003: FundApplication = {
  id: 'APP003',
  enterpriseName: '翼翔无人机科技有限公司',
  applicant: '张伟强',
  contactPhone: '13700137003',
  directions: ['关键技术攻关'],
  requestedAmount: 35000000,
  usageDescription:
    '开展长航时工业无人机核心技术攻关，突破高效气动布局设计、高能量密度动力系统、智能自主飞行控制算法等关键技术。',
  supportingFiles: createSupportingFiles([
    { id: 'F008', name: '营业执照.pdf', size: 1900000, type: 'application/pdf', uploadedAt: '2025-04-01T08:30:00Z',
    { id: 'F009', name: '技术攻关方案.pdf', size: 7800000, type: 'application/pdf', uploadedAt: '2025-04-01T08:35:00Z',
    { id: 'F010', name: '知识产权清单.xlsx', size: 120000, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', uploadedAt: '2025-04-01T08:40:00Z',
    { id: 'F011', name: '产学研合作协议.pdf', size: 2400000, type: 'application/pdf', uploadedAt: '2025-04-01T08:45:00Z',
  ]),
  status: '已立项',
  createdAt: '2025-04-01T08:30:00Z',
  currentStep: 4,
  reviewProgress: {
    preliminaryDone: true,
    expertDone: true,
    approvalDone: true,
    currentStage: null,
  },
  reviewRecords: [
    {
      id: 'R008',
      stage: '资格初审',
      stepName: '资格初审',
      reviewer: '王主任',
      reviewedAt: '2025-04-08T14:30:00Z',
      result: '通过',
      comment: '关键技术攻关方向明确，产学研合作基础扎实，申请材料完整。',
      preliminaryScores: { completeness: 92, compliance: 90, overall: 91,
      finalScore: 91.0,
    },
    {
      id: 'R009',
      stage: '专家评议',
      stepName: '专家评议',
      reviewer: '周院士、郑教授、冯研究员',
      reviewedAt: '2025-04-22T09:30:00Z',
      result: '通过',
      comment:
        '技术创新性强，攻关路线清晰，预期成果具有重大产业价值，建议重点支持。',
      scores: { technical: 94, economic: 82, team: 89, risk: 78,
      weightedScore: 85.9,
      finalScore: 85.9,
    },
    {
      id: 'R010',
      stage: '立项核额',
      stepName: '立项核额',
      reviewer: '基金管委会',
      reviewedAt: '2025-05-08T15:00:00Z',
      result: '通过',
      comment: '同意立项，核定资助金额3000万元，分3个里程碑拨付。',
      approvalScores: { overall: 88, amountRationality: 85, priority: 90,
      finalScore: 87.7,
    },
  ],
  approvedAmount: 30000000,
  milestones: [
    {
      id: 'MS003-1',
      index: 1,
      name: '方案设计与详细设计',
      description: '完成气动布局详细设计、动力系统方案设计、飞控算法架构设计',
      plannedDate: '2025-09-30T00:00:00Z',
      amount: 10000000,
      status: '待启动',
    },
    {
      id: 'MS003-2',
      index: 2,
      name: '样机研制与分系统试验',
      description: '完成3架样机制造，完成分系统集成试验与地面联调',
      plannedDate: '2026-03-31T00:00:00Z',
      amount: 10000000,
      status: '待启动',
    },
    {
      id: 'MS003-3',
      index: 3,
      name: '飞行试验与技术鉴定',
      description: '完成累计100架次飞行试验，通过第三方技术鉴定，形成核心知识产权',
      plannedDate: '2026-09-30T00:00:00Z',
      amount: 10000000,
      status: '待启动',
    },
  ],
};

// APP004: 云翼检测技术有限公司 - 初审通过，待专家评议
const app004: FundApplication = {
  id: 'APP004',
  enterpriseName: '云翼检测技术有限公司',
  applicant: '陈晓东',
  contactPhone: '13600136004',
  directions: ['检测能力建设'],
  requestedAmount: 12000000,
  usageDescription:
    '建设航空复合材料专项检测实验室，采购超声检测、红外热成像检测、激光散斑检测等设备。',
  supportingFiles: createSupportingFiles([
    { id: 'F012', name: '营业执照.pdf', size: 1800000, type: 'application/pdf', uploadedAt: '2025-06-01T09:00:00Z',
    { id: 'F013', name: '项目实施方案.pdf', size: 4200000, type: 'application/pdf', uploadedAt: '2025-06-01T09:05:00Z',
  ]),
  status: '初审通过',
  createdAt: '2025-06-01T09:00:00Z',
  currentStep: 1,
  reviewProgress: {
    preliminaryDone: true,
    expertDone: false,
    approvalDone: false,
    currentStage: '专家评议',
  },
  reviewRecords: [
    {
      id: 'R011',
      stage: '资格初审',
      stepName: '资格初审',
      reviewer: '赵科长',
      reviewedAt: '2025-06-10T11:00:00Z',
      result: '通过',
      comment:
        '申请材料基本齐全，检测能力建设方向符合规划，同意进入专家评审环节。建议补充设备技术参数对比表。',
      preliminaryScores: { completeness: 78, compliance: 82, overall: 80,
      finalScore: 80.0,
    },
  ],
};

// APP005: 航科新材料股份有限公司 - 待初审
const app005: FundApplication = {
  id: 'APP005',
  enterpriseName: '航科新材料股份有限公司',
  applicant: '刘海峰',
  contactPhone: '13500135005',
  directions: ['产线扩建', '关键技术攻关'],
  requestedAmount: 120000000,
  usageDescription:
    '扩建高温合金精密铸件产线，同时开展新一代航空发动机涡轮叶片精密铸造技术攻关，实现产线产能提升和核心技术突破的双重目标。',
  supportingFiles: createSupportingFiles([
    { id: 'F014', name: '营业执照.pdf', size: 2600000, type: 'application/pdf', uploadedAt: '2025-06-15T13:00:00Z',
    { id: 'F015', name: '项目可研报告.pdf', size: 9600000, type: 'application/pdf', uploadedAt: '2025-06-15T13:10:00Z',
    { id: 'F016', name: '财务报表2024.pdf', size: 3100000, type: 'application/pdf', uploadedAt: '2025-06-15T13:15:00Z',
    { id: 'F017', name: '土地使用证.pdf', size: 1400000, type: 'application/pdf', uploadedAt: '2025-06-15T13:20:00Z',
    { id: 'F018', name: '专利证书汇总.pdf', size: 5800000, type: 'application/pdf', uploadedAt: '2025-06-15T13:25:00Z',
  ]),
  status: '待初审',
  createdAt: '2025-06-15T13:00:00Z',
  currentStep: 0,
  reviewProgress: {
    preliminaryDone: false,
    expertDone: false,
    approvalDone: false,
    currentStage: '资格初审',
  },
  reviewRecords: [],
};

// APP006: 凌翔航空电子有限公司 - 评审完成等待队列
const app006: FundApplication = {
  id: 'APP006',
  enterpriseName: '凌翔航空电子有限公司',
  applicant: '孙浩然',
  contactPhone: '13400134006',
  directions: ['关键技术攻关'],
  requestedAmount: 50000000,
  usageDescription:
    '开展下一代航空电子综合核心处理机关键技术攻关，突破高性能异构计算架构、高速安全总线、高可靠实时操作系统等核心技术。',
  supportingFiles: createSupportingFiles([
    { id: 'F019', name: '营业执照.pdf', size: 2000000, type: 'application/pdf', uploadedAt: '2025-05-20T10:00:00Z',
    { id: 'F020', name: '技术攻关方案.pdf', size: 6800000, type: 'application/pdf', uploadedAt: '2025-05-20T10:10:00Z',
    { id: 'F021', name: '军方需求对接函.pdf', size: 450000, type: 'application/pdf', uploadedAt: '2025-05-20T10:15:00Z',
  ]),
  status: '等待队列',
  createdAt: '2025-05-20T10:00:00Z',
  currentStep: 3,
  reviewProgress: {
    preliminaryDone: true,
    expertDone: true,
    approvalDone: false,
    currentStage: '立项核额',
  },
  inQueue: true,
  queuePosition: 1,
  queuedAt: '2025-06-01T10:00:00Z',
  approvedAmount: 50000000,
  reviewRecords: [
    {
      id: 'R012',
      stage: '资格初审',
      stepName: '资格初审',
      reviewer: '钱主任',
      reviewedAt: '2025-05-28T14:00:00Z',
      result: '通过',
      comment:
        '技术攻关方向重大，应用需求明确，申请材料齐全，同意进入专家评审。',
      preliminaryScores: { completeness: 93, compliance: 91, overall: 92,
      finalScore: 92.0,
    },
    {
      id: 'R013',
      stage: '专家评议',
      stepName: '专家评议',
      reviewer: '李院士、吴研究员、郑教授',
      reviewedAt: '2025-06-15T10:00:00Z',
      result: '通过',
      comment:
        '技术路线先进，团队实力雄厚，应用需求明确，具有重大战略意义，建议优先立项支持。',
      scores: { technical: 95, economic: 85, team: 93, risk: 80,
      weightedScore: 87.5,
      finalScore: 87.5,
    },
  ],
};

// 基金池数据
const fundPool: FundPool = {
  totalAmount: 500000000,
  committedAmount: 185000000,
  disbursedAmount: 62000000,
  queuedReservedAmount: 50000000,
  updatedAt: '2025-06-18T00:00:00Z',
};

/**
 * 初始化模拟数据
 * @returns 包含基金申请列表和基金池的对象
 */
export function initializeMockData(): {
  applications: FundApplication[];
  fundPool: FundPool;
} {
  return {
    applications: [app001, app002, app003, app004, app005, app006],
    fundPool,
  };
}
