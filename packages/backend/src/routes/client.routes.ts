import { Router } from 'express';
import { createClient, getAllClients, getClientById, updateClient, deleteClient } from '../controllers/client.controller';
import { validate } from '../middleware/validate';
import { createClientSchema, updateClientSchema } from '../schemas/client.schema';

const router = Router();

router.post('/', validate(createClientSchema), createClient);
router.get('/', getAllClients);
router.get('/:id', getClientById);
router.put('/:id', validate(updateClientSchema), updateClient);
router.delete('/:id', deleteClient);

export default router;
