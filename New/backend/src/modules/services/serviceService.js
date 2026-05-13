import dayjs from "dayjs";
import { connect, withTransaction } from "../../db/database.js";
import { HttpError } from "../../utils/httpError.js";
import {
  domainEventNames,
  publishDomainEvent
} from "../../events/domainEvents.js";
import {
  findServiceOrderById,
  findServiceOrderByOrderNumber,
  findTomorrowPickups,
  insertCustomer,
  insertIncomeEntry,
  insertService,
  insertServiceOrder,
  listServiceOrders,
  settleServiceOrder
} from "./serviceRepository.js";
import { geocodeAddress } from "../geocoding/geocodingService.js";

function buildOrderNumber(serviceId) {
  const dateStamp = dayjs().format("YYYYMMDD");
  const compactId = String(serviceId).replaceAll("-", "").slice(0, 6).toUpperCase();
  return `OS-${dateStamp}-${compactId}`;
}

export async function createServiceOrder(data) {
  const location = await geocodeAddress(data.address);

  const order = await withTransaction(async (client) => {
    const customer = await insertCustomer(client, {
      ...data,
      latitude: location.latitude,
      longitude: location.longitude
    });
    const service = await insertService(client, {
      ...data,
      customerId: customer.id
    });
    const orderNumber = buildOrderNumber(service.id);

    const serviceOrder = await insertServiceOrder(client, {
      serviceId: service.id,
      orderNumber
    });

    await insertIncomeEntry(client, {
      description: `Receita gerada pela ordem ${orderNumber}`,
      amount: service.price,
      entryDate: service.delivery_date,
      serviceOrderId: serviceOrder.id
    });

    return findServiceOrderById(client, serviceOrder.id);
  });

  const eventPayload = {
    serviceOrderId: order.service_order_id,
    orderNumber: order.order_number,
    customerName: order.customer_name,
    phone: order.phone,
    address: order.address,
    deliveryDate: order.delivery_date,
    pickupDate: order.pickup_date
  };

  await publishDomainEvent(domainEventNames.newServiceCreated, eventPayload);
  await publishDomainEvent(domainEventNames.serviceScheduled, eventPayload);

  return order;
}

export async function getServiceOrderById(id) {
  const client = await connect();

  try {
    const order = await findServiceOrderById(client, id);

    if (!order) {
      throw new HttpError("Ordem de servico nao encontrada.", 404);
    }

    return order;
  } finally {
    client.release();
  }
}

export async function getServiceOrderByOrderNumber(orderNumber) {
  const client = await connect();

  try {
    const order = await findServiceOrderByOrderNumber(client, orderNumber);

    if (!order) {
      throw new HttpError("Ordem de servico nao encontrada.", 404);
    }

    return order;
  } finally {
    client.release();
  }
}

export async function getServiceOrders(filters) {
  const client = await connect();

  try {
    return await listServiceOrders(client, filters);
  } finally {
    client.release();
  }
}

export async function settleServiceOrderById(serviceOrderId, confirmedBy) {
  return withTransaction(async (client) => {
    const order = await findServiceOrderById(client, serviceOrderId);

    if (!order) {
      throw new HttpError("Ordem de servico nao encontrada.", 404);
    }

    if (order.income_confirmed) {
      throw new HttpError("Esta ordem ja foi baixada no financeiro.", 400);
    }

    await settleServiceOrder(client, {
      serviceOrderId,
      confirmedBy,
      orderNumber: order.order_number
    });

    return findServiceOrderById(client, serviceOrderId);
  });
}

export async function dispatchPickupReminders(selectedDate) {
  const client = await connect();

  try {
    const pickups = await findTomorrowPickups(client, selectedDate);

    await Promise.all(
      pickups.map((pickup) =>
        publishDomainEvent(domainEventNames.pickupReminder, pickup)
      )
    );

    return pickups;
  } finally {
    client.release();
  }
}
