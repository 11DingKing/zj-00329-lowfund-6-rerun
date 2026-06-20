import type {
  FundApplication,
  FundPool,
  ReviewRecord,
  ExpertScores,
  Milestone,
  Disbursement,
} from '../../shared/types.js';
import { initializeMockData } from '../../shared/mockData.js';

function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}${ts}${rand}`;
}

export class MemoryStore {
  private static instance: MemoryStore | null = null;

  applications: FundApplication[];
  fundPool: FundPool;
  initialized: boolean;

  private constructor() {
    const data = initializeMockData();
    this.applications = data.applications;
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

  addApplication(app: Omit<FundApplication, 'id' | 'createdAt' | 'status' | 'currentStep' | 'reviewRecords' | 'supportingFiles'> & { supportingFiles?: FundApplication['supportingFiles'] }): FundApplication {
    const newApp: FundApplication = {
      id: generateId('APP'),
      createdAt: new Date().toISOString(),
      status: '待初审',
      currentStep: 0,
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

  getFundPool(): FundPool & { availableAmount: number; remainingReserve: number } {
    const availableAmount = this.fundPool.totalAmount - this.fundPool.committedAmount;
    const remainingReserve = this.fundPool.totalAmount - this.fundPool.disbursedAmount;
    return {
      ...this.fundPool,
      availableAmount,
      remainingReserve,
    };
  }

  recalculateFundPool(): void {
    let committed = 0;
    let disbursed = 0;

    for (const app of this.applications) {
      if (app.status === '已立项' || app.status === '拨付中' || app.status === '已结题') {
        if (!app.inQueue && app.approvedAmount) {
          committed += app.approvedAmount;
        }
      }
      if (app.disbursements) {
        for (const d of app.disbursements) {
          if (d.status === '已到账') {
            disbursed += d.amount;
          }
        }
      }
    }

    this.fundPool.committedAmount = committed;
    this.fundPool.disbursedAmount = disbursed;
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
    });

    return this.getApplicationById(applicationId);
  }

  processQueue(): Array<{ applicationId: string; success: boolean; message: string; approvedAmount?: number }> {
    const results: Array<{ applicationId: string; success: boolean; message: string; approvedAmount?: number }> = [];
    let queue = this.getQueue();

    for (const app of queue) {
      const pool = this.getFundPool();
      const amount = app.approvedAmount ?? 0;

      if (pool.availableAmount >= amount) {
        this.updateApplication(app.id, {
          status: '已立项',
          currentStep: 3,
          inQueue: false,
          queuePosition: undefined,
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

  releaseCommitted(amount: number): void {
    this.fundPool.committedAmount = Math.max(0, this.fundPool.committedAmount - amount);
    this.fundPool.updatedAt = new Date().toISOString();
  }
}

export default MemoryStore.getInstance();
