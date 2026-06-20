import { Router, type Request, type Response } from 'express';
import store from '../store/memoryStore.js';

const router = Router();

router.get('/fund-pool', (req: Request, res: Response): void => {
  try {
    const pool = store.getFundPool();
    res.json(pool);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.get('/queue', (req: Request, res: Response): void => {
  try {
    const queue = store.getQueue();
    res.json(queue);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

router.put('/queue/process', (req: Request, res: Response): void => {
  try {
    const results = store.processQueue();
    res.json(results);
  } catch (e) {
    res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
