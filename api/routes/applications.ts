import { Router, type Request, type Response } from 'express';
import store from '../store/memoryStore.js';
import type {
  FundApplication,
  ReviewRecord,
  ExpertScores,
  Milestone,
  Disbursement,
} from '../../shared/types.js';

const router = Router();

function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}${ts}${rand}`;
}

function calculateWeightedScore(scores: ExpertScores): number {
  const { technical, economic, team, risk } = scores;
  return technical * 0.35 + economic * 0.3 + team * 0.2 + risk * 0.15;
}

function generateTransactionId(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 900000 + 100000);
  return `TXN${y}${m}${d}${rand}`;
}

router.get('/', (req: Request, res: Response): void => {
  try {
    const apps = store.getAllApplications();
    res.json(apps);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.get('/enterprise/:name', (req: Request, res: Response): void => {
  try {
    const { name } = req.params;
    const apps = store.getApplicationsByEnterprise(decodeURIComponent(name));
    res.json(apps);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }
    res.json(app);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.post('/', (req: Request, res: Response): void => {
  try {
    const body = req.body as Partial<FundApplication>;
    if (!body.enterpriseName || !body.applicant || !body.contactPhone || !body.directions || !body.requestedAmount || !body.usageDescription) {
      res.status(400).json({ error: '缺少必填字段' });
      return;
    }
    const newApp = store.addApplication({
      enterpriseName: body.enterpriseName,
      applicant: body.applicant,
      contactPhone: body.contactPhone,
      directions: body.directions,
      requestedAmount: body.requestedAmount,
      usageDescription: body.usageDescription,
      supportingFiles: body.supportingFiles ?? [],
    });
    res.status(201).json(newApp);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/preliminary', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { pass, opinion, reviewer } = req.body as { pass: boolean; opinion: string; reviewer: string };

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (app.status !== '待初审') {
      res.status(400).json({ error: '当前状态不允许初审' });
      return;
    }

    const record: ReviewRecord = {
      id: generateId('R'),
      stepName: '初审',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: pass ? '通过' : '驳回',
      comment: opinion,
    };

    const newRecords = [...app.reviewRecords, record];

    if (pass) {
      const updated = store.updateApplication(id, {
        status: '评审中',
        currentStep: 1,
        reviewRecords: newRecords,
      });
      res.json(updated);
    } else {
      const updated = store.updateApplication(id, {
        status: '已驳回',
        reviewRecords: newRecords,
        rejectionReason: opinion,
      });
      res.json(updated);
    }
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/expert-score', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { scores, opinion, reviewer } = req.body as { scores: ExpertScores; opinion: string; reviewer: string };

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (app.status !== '评审中') {
      res.status(400).json({ error: '当前状态不允许专家评审' });
      return;
    }

    const weightedScore = calculateWeightedScore(scores);
    const isPass = weightedScore >= 60;

    const record: ReviewRecord = {
      id: generateId('R'),
      stepName: '专家评审',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: isPass ? '通过' : '驳回',
      comment: opinion,
      scores,
      weightedScore: Number(weightedScore.toFixed(1)),
    };

    const newRecords = [...app.reviewRecords, record];

    if (isPass) {
      const updated = store.updateApplication(id, {
        currentStep: 2,
        reviewRecords: newRecords,
      });
      res.json(updated);
    } else {
      const updated = store.updateApplication(id, {
        status: '已驳回',
        reviewRecords: newRecords,
        rejectionReason: `专家评审加权分 ${weightedScore.toFixed(1)} 低于60分，${opinion}`,
      });
      res.json(updated);
    }
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/approve', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { approvedAmount, opinion, reviewer, milestones } = req.body as {
      approvedAmount: number;
      opinion: string;
      reviewer: string;
      milestones?: Omit<Milestone, 'id' | 'status'>[];
    };

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (app.status !== '评审中') {
      res.status(400).json({ error: '当前状态不允许立项审批' });
      return;
    }

    if (!approvedAmount || approvedAmount <= 0) {
      res.status(400).json({ error: '核定金额无效' });
      return;
    }

    const record: ReviewRecord = {
      id: generateId('R'),
      stepName: '立项审批',
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: '通过',
      comment: opinion,
    };

    const newRecords = [...app.reviewRecords, record];
    const pool = store.getFundPool();

    if (pool.availableAmount >= approvedAmount) {
      const newMilestones: Milestone[] = (milestones ?? []).map((m, idx) => ({
        ...m,
        id: generateId('MS'),
        index: idx + 1,
        status: '待启动',
      }));

      const updated = store.updateApplication(id, {
        approvedAmount,
        milestones: newMilestones.length > 0 ? newMilestones : app.milestones,
        status: '已立项',
        currentStep: 3,
        reviewRecords: newRecords,
      });
      store.recalculateFundPool();
      res.json({ success: true, data: updated });
    } else {
      const queued = store.addToQueue(id, approvedAmount);
      const updated = store.updateApplication(id, {
        reviewRecords: newRecords,
      });
      res.json({ success: false, inQueue: true, data: updated });
    }
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/disbursement/:milestoneId/review', (req: Request, res: Response): void => {
  try {
    const { id, milestoneId } = req.params;
    const { pass, opinion, reviewer } = req.body as { pass: boolean; opinion: string; reviewer: string };

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (app.status !== '已立项' && app.status !== '拨付中') {
      res.status(400).json({ error: '当前状态不允许审核里程碑' });
      return;
    }

    if (!app.milestones) {
      res.status(400).json({ error: '该申请无里程碑信息' });
      return;
    }

    const msIdx = app.milestones.findIndex((m) => m.id === milestoneId);
    if (msIdx === -1) {
      res.status(404).json({ error: '里程碑不存在' });
      return;
    }

    const newMilestones = [...app.milestones];
    newMilestones[msIdx] = {
      ...newMilestones[msIdx],
      status: pass ? '审核通过' : '已驳回',
      reviewComment: opinion,
    };

    const record: ReviewRecord = {
      id: generateId('R'),
      stepName: `里程碑${newMilestones[msIdx].index}审核`,
      reviewer,
      reviewedAt: new Date().toISOString(),
      result: pass ? '通过' : '驳回',
      comment: opinion,
    };

    const newRecords = [...app.reviewRecords, record];

    const updated = store.updateApplication(id, {
      status: '拨付中',
      currentStep: 4,
      milestones: newMilestones,
      reviewRecords: newRecords,
    });

    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/disbursement/:milestoneId/release', (req: Request, res: Response): void => {
  try {
    const { id, milestoneId } = req.params;

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (!app.milestones) {
      res.status(400).json({ error: '该申请无里程碑信息' });
      return;
    }

    const msIdx = app.milestones.findIndex((m) => m.id === milestoneId);
    if (msIdx === -1) {
      res.status(404).json({ error: '里程碑不存在' });
      return;
    }

    const milestone = app.milestones[msIdx];
    if (milestone.status !== '审核通过' && milestone.status !== '已拨款') {
      res.status(400).json({ error: '里程碑未审核通过，无法拨款' });
      return;
    }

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

    const updated = store.updateApplication(id, {
      milestones: newMilestones,
      disbursements: newDisbursements,
    });

    store.recalculateFundPool();
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/complete', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;

    const app = store.getApplicationById(id);
    if (!app) {
      res.status(404).json({ error: '申请不存在' });
      return;
    }

    if (app.status !== '拨付中') {
      res.status(400).json({ error: '当前状态不允许结题' });
      return;
    }

    const approvedAmount = app.approvedAmount ?? 0;
    store.releaseCommitted(approvedAmount);

    const record: ReviewRecord = {
      id: generateId('R'),
      stepName: '结题验收',
      reviewer: req.body?.reviewer ?? '验收专家组',
      reviewedAt: new Date().toISOString(),
      result: '通过',
      comment: req.body?.opinion ?? '项目验收通过，同意结题。',
    };

    const newRecords = [...app.reviewRecords, record];

    const updated = store.updateApplication(id, {
      status: '已结题',
      currentStep: 5,
      reviewRecords: newRecords,
    });

    store.recalculateFundPool();
    const queueResults = store.processQueue();

    res.json({
      application: updated,
      queueProcessed: queueResults,
    });
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
