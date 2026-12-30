import { Router } from 'express';
import * as transactions from '../controllers/transactionController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { filterSchema, idSchema, listSchema, transactionSchema } from '../utils/validators.js';

export const transactionRoutes = Router();

transactionRoutes.use(requireAuth);
transactionRoutes.get('/', validate({ query: listSchema }), transactions.list);
transactionRoutes.post('/', validate({ body: transactionSchema }), transactions.create);
transactionRoutes.get('/summary', validate({ query: filterSchema }), transactions.summary);
transactionRoutes.get('/export', validate({ query: filterSchema }), transactions.exportCsv);
transactionRoutes.put('/:id', validate({ params: idSchema, body: transactionSchema }), transactions.update);
transactionRoutes.delete('/:id', validate({ params: idSchema }), transactions.remove);
