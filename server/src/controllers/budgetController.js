import * as budgets from '../services/budgetService.js';

export const get = async (req, res) => res.json(await budgets.forMonth(req.user._id, req.valid.query.month));
export const set = async (req, res) => res.json(await budgets.setLimit(req.user._id, req.valid.body));
