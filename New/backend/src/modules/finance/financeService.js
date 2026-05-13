import { connect, withTransaction } from "../../db/database.js";
import { getFinancialSummary, insertExpense } from "./financeRepository.js";

export async function createExpense(payload) {
  return withTransaction(async (client) => insertExpense(client, payload));
}

export async function getFinanceDashboard(filters) {
  const client = await connect();

  try {
    const summary = await getFinancialSummary(client, filters);
    const totalIncome = Number(summary.totals.total_income);
    const pendingIncome = Number(summary.totals.pending_income);
    const totalExpense = Number(summary.totals.total_expense);

    return {
      totals: {
        totalIncome,
        pendingIncome,
        totalExpense,
        profit: totalIncome - totalExpense
      },
      dailyFlow: summary.dailyFlow.map((row) => ({
        date: row.entry_date,
        income: Number(row.income),
        pendingIncome: Number(row.pending_income),
        expense: Number(row.expense),
        balance: Number(row.income) - Number(row.expense)
      })),
      expensesByCategory: summary.expensesByCategory.map((row) => ({
        category: row.category,
        total: Number(row.total)
      })),
      recentEntries: summary.recentEntries.map((row) => ({
        ...row,
        amount: Number(row.amount)
      }))
    };
  } finally {
    client.release();
  }
}
