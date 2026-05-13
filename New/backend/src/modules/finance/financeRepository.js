export async function insertExpense(client, payload) {
  const result = await client.query(
    `
      INSERT INTO financial_entries (
        entry_type,
        expense_category,
        description,
        amount,
        entry_date,
        is_confirmed,
        confirmed_at
      )
      VALUES ('expense', $1, $2, $3, $4, TRUE, NOW())
      RETURNING *
    `,
    [payload.category, payload.description, payload.amount, payload.entryDate]
  );

  return result.rows[0];
}

export async function getFinancialSummary(client, filters = {}) {
  const params = [];
  const clauses = [];

  if (filters.startDate) {
    params.push(filters.startDate);
    clauses.push(`entry_date >= $${params.length}`);
  }

  if (filters.endDate) {
    params.push(filters.endDate);
    clauses.push(`entry_date <= $${params.length}`);
  }

  const whereClause = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const expenseClauses = ["entry_type = 'expense'"];

  if (filters.startDate) {
    expenseClauses.push(`entry_date >= $1`);
  }

  if (filters.endDate) {
    expenseClauses.push(`entry_date <= $${filters.startDate ? 2 : 1}`);
  }

  const expenseWhereClause = `WHERE ${expenseClauses.join(" AND ")}`;

  const totals = await client.query(
    `
      SELECT
        COALESCE(
          SUM(
            CASE
              WHEN entry_type = 'income' AND is_confirmed = TRUE THEN amount
            END
          ),
          0
        ) AS total_income,
        COALESCE(
          SUM(
            CASE
              WHEN entry_type = 'income' AND is_confirmed = FALSE THEN amount
            END
          ),
          0
        ) AS pending_income,
        COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN amount END), 0) AS total_expense
      FROM financial_entries
      ${whereClause}
    `,
    params
  );

  const dailyFlow = await client.query(
    `
      SELECT
        entry_date,
        COALESCE(
          SUM(
            CASE
              WHEN entry_type = 'income' AND is_confirmed = TRUE THEN amount
            END
          ),
          0
        ) AS income,
        COALESCE(
          SUM(
            CASE
              WHEN entry_type = 'income' AND is_confirmed = FALSE THEN amount
            END
          ),
          0
        ) AS pending_income,
        COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN amount END), 0) AS expense
      FROM financial_entries
      ${whereClause}
      GROUP BY entry_date
      ORDER BY entry_date DESC
    `,
    params
  );

  const expensesByCategory = await client.query(
    `
      SELECT
        expense_category AS category,
        COALESCE(SUM(amount), 0) AS total
      FROM financial_entries
      ${expenseWhereClause}
      GROUP BY expense_category
      ORDER BY total DESC
    `,
    params
  );

  const recentEntries = await client.query(
    `
      SELECT
        id,
        entry_type,
        expense_category,
        description,
        amount,
        entry_date,
        is_confirmed,
        confirmed_at,
        service_order_id,
        created_at
      FROM financial_entries
      ${whereClause}
      ORDER BY entry_date DESC, created_at DESC
      LIMIT 15
    `,
    params
  );

  return {
    totals: totals.rows[0],
    dailyFlow: dailyFlow.rows,
    expensesByCategory: expensesByCategory.rows,
    recentEntries: recentEntries.rows
  };
}
