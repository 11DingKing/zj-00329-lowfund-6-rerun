## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA 应用"]
        A1["企业端工作台模块"]
        A2["管理端工作台模块"]
        A3["通用组件库（卡片/表单/时间轴等）"]
        A --> A1
        A --> A2
        A --> A3
    end
    subgraph "状态管理层"
        B["Zustand Store"]
        B1["申请数据 Store"]
        B2["基金池 Store"]
        B3["用户会话 Store"]
        B --> B1
        B --> B2
        B --> B3
    end
    subgraph "数据层（Mock + 持久化）"
        C["localStorage 持久化"]
        C1["申请初始样例数据（5条）"]
        C2["基金池初始数据（5亿）"]
        C3["操作日志留痕"]
    end
    subgraph "后端服务层（Express）"
        D["Express API Server"]
        D1["申请 CRUD 接口"]
        D2["评审流程接口"]
        D3["基金池查询接口"]
        D4["拨款操作接口"]
        D --> D1
        D --> D2
        D --> D3
        D --> D4
    end
    A1 --> B
    A2 --> B
    B --> C
    B --> D
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + tailwindcss@3 + Vite + react-router-dom@6 + zustand@4 + lucide-react
- **初始化工具**：vite-init（react-express-ts 模板）
- **后端**：Express@4 + TypeScript（ESM 格式）
- **数据库**：无数据库，使用 Mock 数据 + localStorage 前端持久化，后端仅做接口转发与内存数据管理
- **UI 增强**：自定义 CSS 动画，无第三方 UI 组件库依赖

## 3. 路由定义

| 路由 | 用途 | 访问角色 |
|------|------|----------|
| `/` | 登录选择页（企业/管理端入口） | 公开 |
| `/enterprise` | 企业端工作台仪表盘 | 企业用户 |
| `/enterprise/apply` | 新建扶持申请 | 企业用户 |
| `/enterprise/applications` | 我的申请列表 | 企业用户 |
| `/enterprise/applications/:id` | 申请详情与拨款追踪 | 企业用户 |
| `/admin` | 管理端仪表盘（含基金池看板） | 管理员 |
| `/admin/review` | 评审工作台（待办列表） | 管理员 |
| `/admin/review/preliminary/:id` | 资格初审页面 | 管理员 |
| `/admin/review/expert/:id` | 专家打分评议页面 | 管理员 |
| `/admin/review/approval/:id` | 立项核定额度页面 | 管理员 |
| `/admin/funding/:id` | 里程碑拨款审核页面 | 管理员 |
| `/admin/queue` | 等待队列管理页面 | 管理员 |

## 4. API 定义

### 4.1 TypeScript 核心类型

```typescript
// 投资方向
type InvestmentDirection = '检测能力建设' | '关键技术攻关' | '产线扩建';

// 申请状态
type ApplicationStatus = '待初审' | '评审中' | '已立项' | '拨付中' | '已结题' | '已驳回';

// 申请记录
interface FundApplication {
  id: string;
  enterpriseName: string;
  applicant: string;
  contactPhone: string;
  directions: InvestmentDirection[];
  requestedAmount: number;        // 申请额度（元）
  usageDescription: string;        // 具体用途
  supportingFiles: SupportingFile[];
  status: ApplicationStatus;
  createdAt: string;
  currentStep: number;             // 当前所处步骤 0-5
  reviewRecords: ReviewRecord[];   // 评审留痕
  approvedAmount?: number;         // 核定额度（立项时填写）
  milestones?: Milestone[];        // 里程碑拨款计划
  disbursements?: Disbursement[];  // 已拨款项
  rejectionReason?: string;        // 驳回原因
  inQueue?: boolean;               // 是否在等待队列
  queuePosition?: number;          // 队列位置
}

interface SupportingFile {
  id: string;
  name: string;
  uploadTime: string;
  fileSize: string;
}

interface ReviewRecord {
  id: string;
  stage: '初审' | '专家评审' | '立项核定' | '拨款审核';
  reviewer: string;
  reviewTime: string;
  opinion: string;
  result: '通过' | '驳回' | '待定';
  scores?: ExpertScores;
}

interface ExpertScores {
  technicalFeasibility: number;   // 技术可行性 0-100，权重20%
  economicBenefit: number;        // 经济效益 0-100，权重30%
  teamCapability: number;         // 团队能力 0-100，权重20%
  riskAssessment: number;         // 风险评估 0-100，权重30%
  totalWeighted: number;          // 加权总分（自动计算）
}

interface Milestone {
  id: string;
  order: number;
  name: string;                    // 里程碑名称
  plannedAmount: number;           // 计划拨付金额
  percentage: number;              // 占核定额度百分比
  status: '待启动' | '待审核' | '审核通过' | '已拨款' | '已驳回';
  completedProof?: string;         // 完成证明材料说明
  reviewRecord?: ReviewRecord;
  disbursement?: Disbursement;
}

interface Disbursement {
  id: string;
  milestoneId: string;
  amount: number;
  disbursementDate: string;
  status: '待放款' | '处理中' | '已到账' | '失败';
  transactionNo?: string;          // 流水号
  arrivedDate?: string;
}

// 基金池
interface FundPool {
  totalAmount: number;             // 总盘子 5亿
  committedAmount: number;         // 已立项占用（核定额度合计）
  disbursedAmount: number;         // 已实际拨付
  updatedAt: string;
}

// 基金池计算属性
// availableAmount = totalAmount - committedAmount （剩余可用，用于核定新立项）
// remainingReserve = totalAmount - disbursedAmount （剩余未拨出总额度）
```

### 4.2 接口列表

| Method | Path | 说明 | 请求体 | 响应 |
|--------|------|------|--------|------|
| GET | `/api/applications` | 获取全量申请（管理端） | - | `FundApplication[]` |
| GET | `/api/applications/enterprise/:name` | 获取某企业申请列表 | - | `FundApplication[]` |
| GET | `/api/applications/:id` | 获取单条申请详情 | - | `FundApplication` |
| POST | `/api/applications` | 提交新申请 | `Partial<FundApplication>` | `FundApplication` |
| PUT | `/api/applications/:id/preliminary` | 资格初审操作 | `{ pass: boolean; opinion: string; reviewer: string }` | `FundApplication` |
| PUT | `/api/applications/:id/expert-score` | 提交专家评分 | `{ scores: ExpertScores; opinion: string; reviewer: string }` | `FundApplication` |
| PUT | `/api/applications/:id/approve` | 立项核定额度 | `{ approvedAmount: number; opinion: string; reviewer: string; milestones: Milestone[] }` | `{ success: boolean; inQueue?: boolean; data?: FundApplication }` |
| PUT | `/api/applications/:id/disbursement/:milestoneId/review` | 审核里程碑拨款 | `{ milestoneId; pass: boolean; opinion: string; reviewer: string }` | `FundApplication` |
| PUT | `/api/applications/:id/disbursement/:milestoneId/release` | 确认放款（模拟到账） | - | `FundApplication` |
| PUT | `/api/applications/:id/complete` | 项目结题 | - | `FundApplication` |
| GET | `/api/fund-pool` | 获取基金池实时数据 | - | `FundPool & { availableAmount: number; remainingReserve: number }` |
| GET | `/api/queue` | 获取等待队列 | - | `FundApplication[]` |
| PUT | `/api/queue/process` | 尝试释放余额处理等待队列（当有项目结题/调整时） | - | `ProcessedResult[]` |

## 5. 服务器架构图

```mermaid
graph LR
    A["前端 React 组件"] --> B["Zustand Actions"]
    B --> C["fetch /api/*"]
    C --> D["Express Router 层"]
    D --> E["Service 业务逻辑层"]
    E --> F["MemoryStore 内存数据层"]
    F --> G["样例数据初始化模块"]
    F --> H["操作日志留痕模块"]
    E --> I["基金池计算服务"]
    I --> F
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    FUND_APPLICATION ||--o{ SUPPORTING_FILE : has
    FUND_APPLICATION ||--o{ REVIEW_RECORD : has
    FUND_APPLICATION ||--o{ MILESTONE : has
    FUND_APPLICATION ||--o{ DISBURSEMENT : has
    MILESTONE ||--o| DISBURSEMENT : triggers
    MILESTONE ||--o| REVIEW_RECORD : has
    EXPERT_SCORES ||--|| REVIEW_RECORD : belongs_to
    FUND_POOL ||--o{ FUND_APPLICATION : "funds (committed)"

    FUND_APPLICATION {
        string id PK
        string enterpriseName
        string applicant
        string contactPhone
        string directions
        number requestedAmount
        string usageDescription
        string status
        string createdAt
        number approvedAmount
        boolean inQueue
        number queuePosition
    }

    SUPPORTING_FILE {
        string id PK
        string applicationId FK
        string name
        string uploadTime
        string fileSize
    }

    REVIEW_RECORD {
        string id PK
        string applicationId FK
        string milestoneId FK
        string stage
        string reviewer
        string reviewTime
        string opinion
        string result
    }

    EXPERT_SCORES {
        string reviewRecordId PK
        number technicalFeasibility
        number economicBenefit
        number teamCapability
        number riskAssessment
        number totalWeighted
    }

    MILESTONE {
        string id PK
        string applicationId FK
        number order
        string name
        number plannedAmount
        number percentage
        string status
    }

    DISBURSEMENT {
        string id PK
        string applicationId FK
        string milestoneId FK
        number amount
        string disbursementDate
        string status
        string transactionNo
    }

    FUND_POOL {
        number totalAmount PK
        number committedAmount
        number disbursedAmount
        string updatedAt
    }
```

### 6.2 初始数据

- **基金池**：totalAmount = 500,000,000 元（5亿），初始 committedAmount = 185,000,000，disbursedAmount = 62,000,000
- **样例申请（5条）**：
  1. 天航智能装备有限公司 - 产线扩建 - 申请 8000 万 - 状态：拨付中 - 已核定 6500 万，已拨 2000 万
  2. 翼翔无人机科技有限公司 - 关键技术攻关 - 申请 3500 万 - 状态：已立项 - 已核定 3000 万
  3. 云翼检测技术有限公司 - 检测能力建设 - 申请 1200 万 - 状态：评审中 - 已通过初审，待专家打分
  4. 航科新材料股份有限公司 - 产线扩建 + 关键技术攻关 - 申请 1.2 亿 - 状态：待初审
  5. 星空航空器制造有限公司 - 检测能力建设 - 申请 9800 万 - 状态：已结题 - 核定 9000 万，全额拨完
  6. （等待队列样例）凌翔航空电子有限公司 - 关键技术攻关 - 申请 5000 万 - 因余额不足进入等待队列
