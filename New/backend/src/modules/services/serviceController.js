import dayjs from "dayjs";
import {
  createServiceSchema,
  serviceDateQuerySchema,
  serviceListQuerySchema,
  settleServiceOrderSchema
} from "./serviceSchemas.js";
import {
  createServiceOrder,
  dispatchPickupReminders,
  getServiceOrders,
  settleServiceOrderById
} from "./serviceService.js";

export async function createService(request, response, next) {
  try {
    const payload = createServiceSchema.parse(request.body);
    const serviceOrder = await createServiceOrder(payload);

    return response.status(201).json(serviceOrder);
  } catch (error) {
    return next(error);
  }
}

export async function listOrders(request, response, next) {
  try {
    const filters = serviceListQuerySchema.parse(request.query);
    const orders = await getServiceOrders(filters);
    return response.json(orders);
  } catch (error) {
    return next(error);
  }
}

export async function settleOrder(request, response, next) {
  try {
    const payload = settleServiceOrderSchema.parse(request.body || {});
    const order = await settleServiceOrderById(
      request.params.id,
      payload.confirmedBy
    );

    return response.json({
      message: "Ordem baixada e receita confirmada com sucesso.",
      order
    });
  } catch (error) {
    return next(error);
  }
}

export async function runPickupReminders(request, response, next) {
  try {
    const parsed = serviceDateQuerySchema.parse({
      date: request.body.date || dayjs().add(1, "day").format("YYYY-MM-DD")
    });
    const reminders = await dispatchPickupReminders(parsed.date);

    return response.json({
      message: "Lembretes processados.",
      total: reminders.length,
      reminders
    });
  } catch (error) {
    return next(error);
  }
}
