import { Router } from 'express';
import { generateInvoice } from '../controllers/invoice.controller';

const router = Router();

router.get('/:saleId', generateInvoice);

export default router;
