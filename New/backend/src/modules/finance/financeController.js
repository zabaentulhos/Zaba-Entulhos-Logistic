import { createExpenseSchema, financeFilterSchema } from "./financeSchemas.js";
import { createExpense, getFinanceDashboard } from "./financeService.js";

export async function postExpense(request, response, next) {
  try {
    const payload = createExpenseSchema.parse(request.body);
    const expense = await createExpense(payload);
    return response.status(201).json(expense);
  } catch (error) {
    return next(error);
  }
}

export async function getDashboard(request, response, next) {
  try {
    const filters = financeFilterSchema.parse(request.query);
    const dashboard = await getFinanceDashboard(filters);
    return response.json(dashboard);
  } catch (error) {
    return next(error);
  }
}
