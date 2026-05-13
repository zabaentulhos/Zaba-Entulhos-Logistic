function normalizeDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

export async function insertCustomer(client, customer) {
  const result = await client.query(
    `
      INSERT INTO customers (name, document, phone, address, reference_point, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    [
      customer.customerName,
      customer.document,
      customer.phone,
      customer.address,
      customer.referencePoint,
      customer.latitude,
      customer.longitude
    ]
  );

  return result.rows[0];
}

export async function insertService(client, service) {
  const result = await client.query(
    `
      INSERT INTO services (
        customer_id,
        service_type,
        dumpsters_count,
        delivery_date,
        pickup_date,
        price,
        notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    [
      service.customerId,
      service.serviceType,
      service.dumpstersCount,
      service.deliveryDate,
      service.pickupDate,
      service.price,
      service.notes
    ]
  );

  return result.rows[0];
}

export async function insertServiceOrder(client, payload) {
  const result = await client.query(
    `
      INSERT INTO service_orders (service_id, order_number)
      VALUES ($1, $2)
      RETURNING *
    `,
    [payload.serviceId, payload.orderNumber]
  );

  return result.rows[0];
}

export async function insertIncomeEntry(client, payload) {
  const result = await client.query(
    `
      INSERT INTO financial_entries (
        entry_type,
        description,
        amount,
        entry_date,
        is_confirmed,
        service_order_id
      )
      VALUES ('income', $1, $2, $3, FALSE, $4)
      RETURNING *
    `,
    [payload.description, payload.amount, payload.entryDate, payload.serviceOrderId]
  );

  return result.rows[0];
}

export async function findServiceOrderById(client, id) {
  const result = await client.query(
    `
      SELECT
        so.id AS service_order_id,
        so.order_number,
        so.created_at AS order_created_at,
        s.id AS service_id,
        s.service_type,
        s.dumpsters_count,
        s.delivery_date,
        s.pickup_date,
        s.price,
        s.notes,
        s.status,
        c.id AS customer_id,
        c.name AS customer_name,
        c.document AS customer_document,
        c.phone,
        c.address,
        c.reference_point,
        c.latitude,
        c.longitude,
        fe.is_confirmed AS income_confirmed,
        fe.confirmed_at AS income_confirmed_at
      FROM service_orders so
      INNER JOIN services s ON s.id = so.service_id
      INNER JOIN customers c ON c.id = s.customer_id
      LEFT JOIN financial_entries fe
        ON fe.service_order_id = so.id
       AND fe.entry_type = 'income'
      WHERE so.id = $1
    `,
    [id]
  );

  return result.rows[0] || null;
}

export async function findServiceOrderByOrderNumber(client, orderNumber) {
  const result = await client.query(
    `
      SELECT
        so.id AS service_order_id,
        so.order_number,
        so.created_at AS order_created_at,
        s.id AS service_id,
        s.service_type,
        s.dumpsters_count,
        s.delivery_date,
        s.pickup_date,
        s.price,
        s.notes,
        s.status,
        c.id AS customer_id,
        c.name AS customer_name,
        c.document AS customer_document,
        c.phone,
        c.address,
        c.reference_point,
        c.latitude,
        c.longitude,
        fe.is_confirmed AS income_confirmed,
        fe.confirmed_at AS income_confirmed_at
      FROM service_orders so
      INNER JOIN services s ON s.id = so.service_id
      INNER JOIN customers c ON c.id = s.customer_id
      LEFT JOIN financial_entries fe
        ON fe.service_order_id = so.id
       AND fe.entry_type = 'income'
      WHERE so.order_number = $1
    `,
    [orderNumber]
  );

  return result.rows[0] || null;
}

export async function listServiceOrders(client, filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.startDate) {
    params.push(filters.startDate);
    clauses.push(`s.delivery_date >= $${params.length}`);
  }

  if (filters.endDate) {
    params.push(filters.endDate);
    clauses.push(`s.delivery_date <= $${params.length}`);
  }

  const whereClause = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const result = await client.query(
    `
      SELECT
        s.id AS service_id,
        so.id AS service_order_id,
        so.order_number,
        so.created_at AS order_created_at,
        s.service_type,
        s.dumpsters_count,
        s.delivery_date,
        s.pickup_date,
        s.price,
        s.status,
        c.name AS customer_name,
        c.document AS customer_document,
        c.phone,
        c.address,
        c.reference_point,
        c.latitude,
        c.longitude,
        fe.is_confirmed AS income_confirmed,
        fe.confirmed_at AS income_confirmed_at
      FROM service_orders so
      INNER JOIN services s ON s.id = so.service_id
      INNER JOIN customers c ON c.id = s.customer_id
      LEFT JOIN financial_entries fe
        ON fe.service_order_id = so.id
       AND fe.entry_type = 'income'
      ${whereClause}
      ORDER BY s.delivery_date DESC, so.created_at DESC
    `,
    params
  );

  return result.rows;
}

export async function listServicesByDay(client, date) {
  const result = await client.query(
    `
      SELECT
        s.id AS service_id,
        s.service_type,
        s.dumpsters_count,
        s.delivery_date,
        s.pickup_date,
        s.price,
        c.name AS customer_name,
        c.phone,
        c.address,
        c.reference_point,
        c.latitude,
        c.longitude,
        so.order_number,
        CASE
          WHEN s.delivery_date = s.pickup_date THEN 'entrega e retirada'
          WHEN s.delivery_date <= s.pickup_date THEN 'entrega'
          ELSE 'retirada'
        END AS stop_type
      FROM services s
      INNER JOIN customers c ON c.id = s.customer_id
      INNER JOIN service_orders so ON so.service_id = s.id
      ORDER BY s.delivery_date ASC, c.name ASC
    `
  );

  return result.rows
    .filter((row) => {
      const normalizedDeliveryDate = normalizeDate(row.delivery_date);
      const normalizedPickupDate = normalizeDate(row.pickup_date);

      return normalizedDeliveryDate === date || normalizedPickupDate === date;
    })
    .map((row) => ({
      ...row,
      stop_type:
        normalizeDate(row.delivery_date) === date &&
        normalizeDate(row.pickup_date) === date
          ? "entrega e retirada"
          : normalizeDate(row.delivery_date) === date
            ? "entrega"
            : "retirada"
    }));
}

export async function findTomorrowPickups(client, date) {
  const result = await client.query(
    `
      SELECT
        s.id AS service_id,
        s.pickup_date,
        so.order_number,
        c.name AS customer_name,
        c.phone,
        c.address,
        c.reference_point
      FROM services s
      INNER JOIN customers c ON c.id = s.customer_id
      INNER JOIN service_orders so ON so.service_id = s.id
      ORDER BY c.name ASC
    `
  );

  return result.rows.filter((row) => normalizeDate(row.pickup_date) === date);
}

export async function settleServiceOrder(client, payload) {
  await client.query(
    `
      UPDATE services
      SET status = 'completed'
      WHERE id = (
        SELECT service_id
        FROM service_orders
        WHERE id = $1
      )
    `,
    [payload.serviceOrderId]
  );

  await client.query(
    `
      UPDATE financial_entries
      SET
        is_confirmed = TRUE,
        confirmed_at = NOW(),
        description = $2
      WHERE service_order_id = $1
        AND entry_type = 'income'
    `,
    [
      payload.serviceOrderId,
      `Receita confirmada por ${payload.confirmedBy} para a ordem ${payload.orderNumber}`
    ]
  );
}
