import { Router } from 'express';
import { createItem, getAllItems, getItemById, updateItem, deleteItem } from '../controllers/item.controller';
import { validate } from '../middleware/validate';
import { createItemSchema, updateItemSchema } from '../schemas/item.schema';

const router = Router();

router.post('/', validate(createItemSchema), createItem);
router.get('/', getAllItems);
router.get('/:id', getItemById);
router.put('/:id', validate(updateItemSchema), updateItem);
router.delete('/:id', deleteItem);

export default router;
