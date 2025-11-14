import { Router } from 'express';
import { createSale, getAllSales, getSaleById } from '../controllers/sale.controller';
import { validate } from '../middleware/validate';
import { createSaleSchema } from '../schemas/sale.schema';

const router = Router();

router.post('/', validate(createSaleSchema), createSale);
router.get('/', getAllSales);
router.get('/:id', getSaleById);

export default router;
