import type {
  FundApplication,
  FundPool,
  ReviewRecord,
  ExpertScores,
  Milestone,
  Disbursement,
  PreliminaryScores,
  ApprovalScores,
  ReviewProgress,
  FundPoolCalculated,
} from '../../shared/types.js';
import { initializeMockData } from '../../shared/mockData.js';

function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}${ts}${rand}`;
}

function createDefaultReviewProgress(): ReviewProgress {
  return {
    preliminaryDone: false,
    expertDone: false,
    approvalDone: false,
    currentStage: '资格初审',
  };
}

export class MemoryStore {
  private static instance: MemoryStore | null = null;

  applications: FundApplication[];
  fundPool: FundPool;
  initialized: boolean;

  private constructor() {
    const data = initializeMockData();
    this.applications = data.applications.map((app) => ({
      ...app,
      reviewProgress: app.reviewProgress ?? createDefaultReviewProgress(),
    }));
    this.fundPool = data.fundPool;
    this.initialized = true;
    this.recalculateFundPool();
  }

  static getInstance(): MemoryStore {
    if (!MemoryStore.instance) {
      MemoryStore.instance = new MemoryStore();
    }
    return MemoryStore.instance;
  }

  getAllApplications(): FundApplication[] {
    return this.applications;
  }

  getApplicationById(id: string): FundApplication | undefined {
    return this.applications.find((app) => app.id === id);
  }

  getApplicationsByEnterprise(name: string): FundApplication[] {
    return this.applications.filter((app) => app.enterpriseName === name);
  }

  addApplication(
    app: Omit<
      FundApplication,
      'id' | 'createdAt' | 'status' | 'currentStep' | 'reviewRecords' | 'supportingFiles' | 'reviewProgress'
    > & { supportingFiles?: FundApplication['supportingFiles'] }
  ): FundApplication {
    const newApp: FundApplication = {
      id: generateId('APP'),
      createdAt: new Date().toISOString(),
      status: '待初审',
      currentStep: 0,
      reviewProgress: createDefaultReviewProgress(),
      reviewRecords: [],
      supportingFiles: app.supportingFiles ?? [],
      enterpriseName: app.enterpriseName,
      applicant: app.applicant,
      contactPhone: app.contactPhone,
      directions: app.directions,
      requestedAmount: app.requestedAmount,
      usageDescription: app.usageDescription,
    };
    this.applications.push(newApp);
    return newApp;
  }

  updateApplication(id: string, patch: Partial<FundApplication>): FundApplication | undefined {
    const idx = this.applications.findIndex((app) => app.id === id);
    if (idx === -1) return undefined;
    this.applications[idx] = { ...this.applications[idx], ...patch };
    return this.applications[idx];
  }

  getFundPool(): FundPoolCalculated {
    this.recalculateFundPool();
    const availableAmount = this.fundPool.totalAmount - this.fundPool.committedAmount;
    const remainingToDisburse = this.fundPool.committedAmount - this.fundPool.disbursedAmount;
    const usageRate =
      this.fundPool.totalAmount > 0
        ? (this.fundPool.committedAmount / this.fundPool.totalAmount) * 100
        : 0;
    return {
      ...this.fundPool,
      availableAmount,
      remainingToDisburse,
      usageRate,
    };
  }

  recalculateFundPool(): void {
    let committed = 0;
    let disbursed = 0;
    let queuedReserved = 0;

    for (const app of this.applications) {
      if (
        (app.status === '已立项' || app.status === '拨付中') &&
        !app.inQueue &&
        app.approvedAmount
      ) {
        committed += app.approvedAmount;
      }
      if (app.status === '已结题' && app.approvedAmount) {
      }
      if (app.disbursements) {
        for (const d of app.disbursements) {
          if (d.status === '已到账') {
            disbursed += d.amount;
          }
        }
      }
      if (app.inQueue && app.approvedAmount) {
        queuedReserved += app.approvedAmount;
      }
    }

    this.fundPool.committedAmount = committed;
    this.fundPool.disbursedAmount = disbursed;
    this.fundPool.queuedReservedAmount = queuedReserved;
    this.fundPool.updatedAt = new Date().toISOString();
  }

  getQueue(): FundApplication[] {
    return this.applications
      .filter((app) => app.inQueue === true)
      .sort((a, b) => (a.queuePosition ?? 0) - (b.queuePosition ?? 0));
  }

  addToQueue(applicationId: string, amount: number): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;

    const queue = this.getQueue();
    const maxPosition = queue.reduce((max, q) => Math.max(max, q.queuePosition ?? 0), 0);

    this.updateApplication(applicationId, {
      inQueue: true,
      queuePosition: maxPosition + 1,
      approvedAmount: amount,
      status: '等待队列',
      queuedAt: new Date().toISOString(),
    });

    this.recalculateFundPool();
    return this.getApplicationById(applicationId);
  }

  removeFromQueue(applicationId: string): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;

    this.updateApplication(applicationId, {
      inQueue: false,
      queuePosition: undefined,
      queuedAt: undefined,
    });

    const queue = this.getQueue();
    queue.forEach((q, idx) => {
      this.updateApplication(q.id, { queuePosition: idx + 1 });
    });

    this.recalculateFundPool();
    return this.getApplicationById(applicationId);
  }

  processQueue(): Array<{
    applicationId: string;
    success: boolean;
    message: string;
    approvedAmount?: number;
  }> {
    const results: Array<{
      applicationId: string;
      success: boolean;
      message: string;
      approvedAmount?: number;
    }> = [];
    let queue = this.getQueue();

    for (const app of queue) {
      const pool = this.getFundPool();
      const amount = app.approvedAmount ?? 0;

      if (pool.availableAmount >= amount) {
        this.updateApplication(app.id, {
          status: '已立项',
          currentStep: 4,
          inQueue: false,
          queuePosition: undefined,
          queuedAt: undefined,
          reviewProgress: {
            ...app.reviewProgress,
            approvalDone: true,
            currentStage: null,
          },
        });
        this.recalculateFundPool();
        results.push({
          applicationId: app.id,
          success: true,
          message: `已从等待队列出队并立项，核定金额 ${amount} 元`,
          approvedAmount: amount,
        });
      } else {
        results.push({
          applicationId: app.id,
          success: false,
          message: `资金不足，继续等待。需要 ${amount} 元，可用 ${pool.availableAmount} 元`,
        });
      }
    }

    queue = this.getQueue();
    queue.forEach((app, idx) => {
      this.updateApplication(app.id, { queuePosition: idx + 1 });
    });

    return results;
  }

  doPreliminaryReview(
    applicationId: string,
    pass: boolean,
    opinion: string,
    reviewer: string,
    scores?: PreliminaryScores
  ): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;
    if (app.status !== '待初审') return undefined;

    const finalScore = scores
      ? Math.round(((scores.completeness + scores.compliance + scores.overall) / 3) * 10) / 10
      : undefined;

    const record: ReviewRecord = {
      id: generateId('R'),
      stage: '资格初审',
      stepName: '资格初审',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: pass ? '通过' : '驳回',
      comment: opinion,
      preliminaryScores: scores,
      finalScore,
    };

    const newRecords = [...app.reviewRecords, record];

    if (pass) {
      return this.updateApplication(applicationId, {
        status: '初审通过',
        currentStep: 1,
        reviewRecords: newRecords,
        reviewProgress: {
          preliminaryDone: true,
          expertDone: false,
          approvalDone: false,
          currentStage: '专家评议',
        },
      });
    } else {
      return this.updateApplication(applicationId, {
        status: '已驳回',
        reviewRecords: newRecords,
        rejectionReason: opinion,
        reviewProgress: {
          ...app.reviewProgress,
          currentStage: null,
        },
      });
    }
  }

  doExpertReview(
    applicationId: string,
    scores: ExpertScores,
    opinion: string,
    reviewer: string,
    passThreshold: number = 60
  ): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;
    if (app.status !== '初审通过' && app.status !== '评审中') return undefined;

    const weighted = scores.technical * 0.2 + scores.economic * 0.3 + scores.team * 0.2 + scores.risk * 0.3;
    const weightedScore = Math.round(weighted * 10) / 10;
    const isPass = weightedScore >= passThreshold;

    const record: ReviewRecord = {
      id: generateId('R'),
      stage: '专家评议',
      stepName: '专家评议',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: isPass ? '通过' : '驳回',
      comment: opinion,
      scores,
      weightedScore,
      finalScore: weightedScore,
    };

    const newRecords = [...app.reviewRecords, record];

    if (isPass) {
      return this.updateApplication(applicationId, {
        status: '评审中',
        currentStep: 2,
        reviewRecords: newRecords,
        reviewProgress: {
          preliminaryDone: true,
          expertDone: true,
          approvalDone: false,
          currentStage: '立项核额',
        },
      });
    } else {
      return this.updateApplication(applicationId, {
        status: '已驳回',
        reviewRecords: newRecords,
        rejectionReason: `专家评审加权分 ${weightedScore} 低于${passThreshold}分，${opinion}`,
        reviewProgress: {
          ...app.reviewProgress,
          currentStage: null,
        },
      });
    }
  }

  doApprovalReview(
    applicationId: string,
    approvedAmount: number,
    opinion: string,
    reviewer: string,
    milestones?: Omit<Milestone, 'id' | 'status'>[],
    scores?: ApprovalScores
  ): { success: boolean; inQueue?: boolean; data?: FundApplication } {
    const app = this.getApplicationById(applicationId);
    if (!app) return { success: false };
    if (app.status !== '评审中' && !app.inQueue) return { success: false };

    const finalScore = scores
      ? Math.round(((scores.overall + scores.amountRationality + scores.priority) / 3) * 10) / 10
      : undefined;

    const record: ReviewRecord = {
      id: generateId('R'),
      stage: '立项核额',
      stepName: '立项核额',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: '通过',
      comment: opinion,
      approvalScores: scores,
      finalScore,
    };

    const newRecords = [...app.reviewRecords, record];
    const pool = this.getFundPool();

    if (pool.availableAmount >= approvedAmount) {
      const newMilestones: Milestone[] = (milestones ?? []).map((m, idx) => ({
        ...m,
        id: generateId('MS'),
        index: idx + 1,
        status: '待启动',
      }));

      const updated = this.updateApplication(applicationId, {
        approvedAmount,
        milestones: newMilestones.length > 0 ? newMilestones : app.milestones,
        status: '已立项',
        currentStep: 4,
        inQueue: false,
        queuePosition: undefined,
        queuedAt: undefined,
        reviewRecords: newRecords,
        reviewProgress: {
          preliminaryDone: true,
          expertDone: true,
          approvalDone: true,
          currentStage: null,
        },
      });
      this.recalculateFundPool();
      return { success: true, data: updated };
    } else {
      const queued = this.addToQueue(applicationId, approvedAmount);
      const updated = this.updateApplication(applicationId, {
        reviewRecords: newRecords,
      });
      return { success: false, inQueue: true, data: updated ?? queued };
    }
  }

  reviewMilestone(
    applicationId: string,
    milestoneId: string,
    pass: boolean,
    opinion: string,
    reviewer: string
  ): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;
    if (app.status !== '已立项' && app.status !== '拨付中') return undefined;
    if (!app.milestones) return undefined;

    const msIdx = app.milestones.findIndex((m) => m.id === milestoneId);
    if (msIdx === -1) return undefined;

    const newMilestones = [...app.milestones];
    newMilestones[msIdx] = {
      ...newMilestones[msIdx],
      status: pass ? '审核通过' : '已驳回',
      reviewComment: opinion,
      completedAt: pass ? new Date().toISOString() : newMilestones[msIdx].completedAt,
    };

    const record: ReviewRecord = {
      id: generateId('R'),
      stage: '拨付审核',
      stepName: `里程碑${newMilestones[msIdx].index}拨付审核`,
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: pass ? '通过' : '驳回',
      comment: opinion,
    };

    const newRecords = [...app.reviewRecords, record];

    const updated = this.updateApplication(applicationId, {
      status: '拨付中',
      currentStep: 5,
      milestones: newMilestones,
      reviewRecords: newRecords,
    });

    return updated;
  }

  releaseFund(applicationId: string, milestoneId: string): FundApplication | undefined {
    const app = this.getApplicationById(applicationId);
    if (!app) return undefined;
    if (!app.milestones) return undefined;

    const msIdx = app.milestones.findIndex((m) => m.id === milestoneId);
    if (msIdx === -1) return undefined;

    const milestone = app.milestones[msIdx];
    if (milestone.status !== '审核通过' && milestone.status !== '已拨款') return undefined;

    const now = new Date().toISOString();
    const disbursement: Disbursement = {
      id: generateId('DIS'),
      milestoneId,
      amount: milestone.amount,
      requestedAt: now,
      disbursedAt: now,
      arrivedAt: now,
      status: '已到账',
      transactionId: generateTransactionId(),
    };

    const newMilestones = [...app.milestones];
    newMilestones[msIdx] = {
      ...newMilestones[msIdx],
      status: '已拨款',
    };

    const newDisbursements = [...(app.disbursements ?? []), disbursement];

    const updated = this.updateApplication(applicationId, {
      milestones: newMilestones,
      disbursements: newDisbursements,
    });

    this.recalculateFundPool();
    return updated;
  }

  completeApplication(applicationId: string, reviewer?: string, opinion?: string): {
    application?: FundApplication;
    queueProcessed: Array<{
      applicationId: string;
      success: boolean;
      message: string;
      approvedAmount?: number;
    }>;
  } {
    const app = this.getApplicationById(applicationId);
    if (!app) return { queueProcessed: [] };
    if (app.status !== '拨付中') return { queueProcessed: [] };

    const record: ReviewRecord = {
      id: generateId('R'),
      stage: '结题验收',
      stepName: '结题验收',
      reviewer: reviewer ?? '验收专家组',
      reviewedAt: new Date().toISOString(),
      result: '通过',
      comment: opinion ?? '项目验收通过，同意结题。',
    };

    const newRecords = [...app.reviewRecords, record];

    const updated = this.updateApplication(applicationId, {
      status: '已结题',
      currentStep: 6,
      reviewRecords: newRecords,
      reviewProgress: {
        ...app.reviewProgress,
        currentStage: null,
      },
    });

    this.recalculateFundPool();
    const queueResults = this.processQueue();

    return {
      application: updated,
      queueProcessed: queueResults,
    };
  }

  releaseCommitted(amount: number): void {
    this.fundPool.committedAmount = Math.max(0, this.fundPool.committedAmount - amount);
    this.fundPool.updatedAt = new Date().toISOString();
  }
}

function generateTransactionId(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 900000 + 100000);
  return `TXN${y}${m}${d}${rand}`;
}

export default MemoryStore.getInstance();
