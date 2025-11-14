import { Router } from 'express';
import { recordPayment, getPaymentsBySale } from '../controllers/payment.controller';
import { validate } from '../middleware/validate';
import { recordPaymentSchema } from '../schemas/payment.schema';

const router = Router();

router.post('/', validate(recordPaymentSchema), recordPayment);
router.get('/sale/:saleId', getPaymentsBySale);

export default router;
