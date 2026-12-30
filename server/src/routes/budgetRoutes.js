import { Router } from 'express';
import * as budgets from '../controllers/budgetController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { budgetQuerySchema, budgetSchema } from '../utils/validators.js';

export const budgetRoutes = Router();

budgetRoutes.use(requireAuth);
budgetRoutes.get('/', validate({ query: budgetQuerySchema }), budgets.get);
budgetRoutes.put('/', validate({ body: budgetSchema }), budgets.set);
