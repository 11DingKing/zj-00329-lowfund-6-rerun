import { Router, type Request, type Response } from 'express';
import store from '../store/memoryStore.js';
import type {
  FundApplication,
  PreliminaryScores,
  ExpertScores,
  ApprovalScores,
  Milestone,
} from '../../shared/types.js';

const router = Router();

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
    const { pass, opinion, reviewer, scores } = req.body as {
      pass: boolean;
      opinion: string;
      reviewer: string;
      scores?: PreliminaryScores;
    };

    const updated = store.doPreliminaryReview(id, pass, opinion, reviewer, scores);
    if (!updated) {
      res.status(400).json({ error: '初审失败，申请不存在或状态不符' });
      return;
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/expert-score', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { scores, opinion, reviewer, passThreshold } = req.body as {
      scores: ExpertScores;
      opinion: string;
      reviewer: string;
      passThreshold?: number;
    };

    const updated = store.doExpertReview(id, scores, opinion, reviewer, passThreshold);
    if (!updated) {
      res.status(400).json({ error: '专家评审失败，申请不存在或状态不符' });
      return;
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/approve', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { approvedAmount, opinion, reviewer, milestones, scores } = req.body as {
      approvedAmount: number;
      opinion: string;
      reviewer: string;
      milestones?: Omit<Milestone, 'id' | 'status'>[];
      scores?: ApprovalScores;
    };

    if (!approvedAmount || approvedAmount <= 0) {
      res.status(400).json({ error: '核定金额无效' });
      return;
    }

    const result = store.doApprovalReview(id, approvedAmount, opinion, reviewer, milestones, scores);
    if (!result.success && !result.inQueue) {
      res.status(400).json({ error: '立项审批失败，申请不存在或状态不符' });
      return;
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/milestones/:milestoneId/review', (req: Request, res: Response): void => {
  try {
    const { id, milestoneId } = req.params;
    const { pass, opinion, reviewer } = req.body as {
      pass: boolean;
      opinion: string;
      reviewer: string;
    };

    const updated = store.reviewMilestone(id, milestoneId, pass, opinion, reviewer);
    if (!updated) {
      res.status(400).json({ error: '里程碑审核失败' });
      return;
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/milestones/:milestoneId/release', (req: Request, res: Response): void => {
  try {
    const { id, milestoneId } = req.params;

    const updated = store.releaseFund(id, milestoneId);
    if (!updated) {
      res.status(400).json({ error: '放款失败' });
      return;
    }
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/:id/complete', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { reviewer, opinion } = req.body as { reviewer?: string; opinion?: string };

    const result = store.completeApplication(id, reviewer, opinion);
    if (!result.application) {
      res.status(400).json({ error: '结题失败' });
      return;
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
