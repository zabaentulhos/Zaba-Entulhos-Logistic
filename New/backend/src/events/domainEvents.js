import { EventEmitter } from "node:events";
import { query } from "../db/database.js";

export const domainEventNames = {
  newServiceCreated: "servico.criado",
  serviceScheduled: "servico.agendado",
  pickupReminder: "coleta.lembrete"
};

const emitter = new EventEmitter();

export function registerDomainEventListeners() {
  emitter.on(domainEventNames.newServiceCreated, async (payload) => {
    console.log("Evento pronto para integracao com WhatsApp:", {
      evento: domainEventNames.newServiceCreated,
      pedido: payload.orderNumber
    });
  });

  emitter.on(domainEventNames.serviceScheduled, async (payload) => {
    console.log("Servico agendado para automacao futura:", {
      evento: domainEventNames.serviceScheduled,
      dataEntrega: payload.deliveryDate
    });
  });

  emitter.on(domainEventNames.pickupReminder, async (payload) => {
    console.log("Lembrete de retirada pronto para envio futuro:", {
      evento: domainEventNames.pickupReminder,
      dataColeta: payload.pickupDate
    });
  });
}

export async function publishDomainEvent(eventName, payload) {
  await query(
    `
      INSERT INTO event_logs (event_name, payload)
      VALUES ($1, $2::jsonb)
    `,
    [eventName, JSON.stringify(payload)]
  );

  emitter.emit(eventName, payload);
}

