import { Router } from 'express';
import { getOutstandingBalances, getAgingReport, getPaymentsByDateRange } from '../controllers/report.controller';
import { ensureAdmin } from '../middleware/auth.middleware';

const router = Router();

// All reporting routes should be admin-only
router.use(ensureAdmin);

router.get('/outstanding', getOutstandingBalances);
router.get('/aging', getAgingReport);
router.get('/payments', getPaymentsByDateRange);

export default router;
