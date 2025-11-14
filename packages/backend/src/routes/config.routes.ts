import { Router } from 'express';
import { getConfig, updateConfig } from '../controllers/config.controller';
import { validate } from '../middleware/validate';
import { updateConfigSchema } from '../schemas/config.schema';
import { ensureAdmin } from '../middleware/auth.middleware';

const router = Router();

// All config routes are admin-only
router.use(ensureAdmin);

router.get('/', getConfig);
router.put('/', validate(updateConfigSchema), updateConfig);

export default router;
