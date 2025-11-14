import { Router } from 'express';
import { ensureAuth } from '../middleware/auth.middleware';
import clientRoutes from './client.routes';
import itemRoutes from './item.routes';
import authRoutes from './auth.routes';
import saleRoutes from './sale.routes';
import paymentRoutes from './payment.routes';
import invoiceRoutes from './invoice.routes';

const router = Router();

// Public routes
router.use('/auth', authRoutes);

// Protected routes
router.use('/clients', ensureAuth, clientRoutes);
router.use('/items', ensureAuth, itemRoutes);
router.use('/sales', ensureAuth, saleRoutes);
router.use('/payments', ensureAuth, paymentRoutes);
router.use('/invoices', ensureAuth, invoiceRoutes);


export default router;
