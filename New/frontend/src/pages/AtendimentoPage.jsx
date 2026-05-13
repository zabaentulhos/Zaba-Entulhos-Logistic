import { useEffect, useMemo, useState } from "react";
import { createService, listServiceOrders } from "../api/client";
import { SectionCard } from "../components/SectionCard";
import { AddressMapField } from "../components/AddressMapField";
import {
  getDocumentLabel,
  formatDocument,
  formatCurrency,
  formatDate,
  formatOrderStatus,
  serviceTypeLabels
} from "../utils";

const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

function buildInitialForm() {
  const today = new Date();
  const pickup = new Date();
  pickup.setDate(today.getDate() + 3);

  const toInputDate = (value) => value.toISOString().slice(0, 10);

  return {
    customerName: "",
    document: "",
    phone: "",
    postalCode: "",
    address: "",
    referencePoint: "",
    serviceType: "dumpster_rental",
    dumpstersCount: 1,
    deliveryDate: toInputDate(today),
    pickupDate: toInputDate(pickup),
    price: "",
    notes: ""
  };
}

function buildAddressMapLink(order) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    order.address
  )}`;
}

export function AtendimentoPage() {
  const [form, setForm] = useState(buildInitialForm);
  const [orders, setOrders] = useState([]);
  const [latestOrder, setLatestOrder] = useState(null);
  const [locationPreview, setLocationPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function loadOrders() {
    const data = await listServiceOrders();
    setOrders(data);
  }

  useEffect(() => {
    loadOrders().catch(() => {
      setFeedback("Nao foi possivel carregar as ordens existentes.");
    });
  }, []);

  const pdfLink = useMemo(() => {
    if (!latestOrder) {
      return "";
    }

    return `${apiBase}/service-orders/${latestOrder.service_order_id}/pdf`;
  }, [latestOrder]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!locationPreview) {
      setFeedback("Confirme a localizacao do endereco antes de salvar a ordem.");
      return;
    }

    setIsSubmitting(true);
    setFeedback("");

    try {
      const payload = {
        ...form,
        dumpstersCount: Number(form.dumpstersCount),
        price: Number(form.price)
      };

      const createdOrder = await createService(payload);
      setLatestOrder(createdOrder);
      setForm(buildInitialForm());
      setLocationPreview(null);
      setFeedback("Ordem de servico criada com sucesso.");
      await loadOrders();
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
          "Nao foi possivel salvar o atendimento."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SectionCard
      eyebrow="Modulo 1"
      title="Atendimento ao cliente"
      description="Cadastre o cliente pelo endereco, confirme o local no mapa e gere a ordem com receita pendente para baixa posterior."
    >
      <div className="two-columns">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="field-grid">
            <label className="field">
              <span>Nome do cliente</span>
              <input
                value={form.customerName}
                onChange={(event) =>
                  updateField("customerName", event.target.value)
                }
                required
              />
            </label>

            <label className="field">
              <span>{getDocumentLabel(form.document)}</span>
              <input
                value={form.document}
                onChange={(event) => updateField("document", event.target.value)}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                required
              />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Telefone</span>
              <input
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Ponto de referencia</span>
              <input
                value={form.referencePoint}
                onChange={(event) =>
                  updateField("referencePoint", event.target.value)
                }
              />
            </label>
          </div>

          <AddressMapField
            postalCode={form.postalCode}
            address={form.address}
            onPostalCodeChange={(value) => updateField("postalCode", value)}
            onAddressChange={(value) => updateField("address", value)}
            onPreviewResolved={setLocationPreview}
          />

          <div className="field-grid">
            <label className="field">
              <span>Tipo de servico</span>
              <select
                value={form.serviceType}
                onChange={(event) =>
                  updateField("serviceType", event.target.value)
                }
              >
                <option value="dumpster_rental">Locacao de tambores</option>
                <option value="material_removal">Retirada de material</option>
                <option value="cleaning">Limpeza</option>
              </select>
            </label>

            <label className="field">
              <span>Numero de tambores</span>
              <input
                type="number"
                min="0"
                value={form.dumpstersCount}
                onChange={(event) =>
                  updateField("dumpstersCount", event.target.value)
                }
              />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Data de entrega</span>
              <input
                type="date"
                value={form.deliveryDate}
                onChange={(event) =>
                  updateField("deliveryDate", event.target.value)
                }
                required
              />
            </label>

            <label className="field">
              <span>Data de retirada</span>
              <input
                type="date"
                value={form.pickupDate}
                onChange={(event) =>
                  updateField("pickupDate", event.target.value)
                }
                required
              />
            </label>
          </div>

          <label className="field">
            <span>Preco</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => updateField("price", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Observacoes internas</span>
            <textarea
              rows="4"
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
            />
          </label>

          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Salvando..." : "Salvar atendimento e gerar ordem"}
          </button>

          {feedback ? <p className="feedback">{feedback}</p> : null}
        </form>

        <div className="stack-column">
          <article className="panel highlight-panel">
            <span className="badge">PDF automatico</span>
            <h3>Ultima ordem gerada</h3>
            {latestOrder ? (
              <>
                <p>
                  <strong>{latestOrder.order_number}</strong> para{" "}
                  {latestOrder.customer_name}
                </p>
                <p>
                  {getDocumentLabel(latestOrder.customer_document)}{" "}
                  {formatDocument(latestOrder.customer_document)} |{" "}
                  {serviceTypeLabels[latestOrder.service_type]} |{" "}
                  {formatCurrency(latestOrder.price)}
                </p>
                <p>Status financeiro: {formatOrderStatus(latestOrder)}</p>
                <div className="location-actions">
                  <a
                    className="secondary-button"
                    href={pdfLink}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Baixar PDF
                  </a>
                  <a
                    className="ghost-button"
                    href={buildAddressMapLink(latestOrder)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Ver local
                  </a>
                </div>
              </>
            ) : (
              <p>A proxima venda confirmada aparecera aqui com o link do PDF.</p>
            )}
          </article>

          <article className="panel orders-panel">
            <div className="panel__head">
              <h3>Ordens recentes</h3>
              <button className="ghost-button" onClick={() => loadOrders()} type="button">
                Atualizar
              </button>
            </div>

            <div className="order-list">
              {orders.map((order) => (
                <article
                  className="order-item order-item--actions"
                  key={order.service_order_id}
                >
                  <div>
                    <strong>{order.order_number}</strong>
                    <span>{order.customer_name}</span>
                    <span>
                      {getDocumentLabel(order.customer_document)}{" "}
                      {formatDocument(order.customer_document)}
                    </span>
                    <span>{order.address}</span>
                  </div>
                  <div className="order-item__side">
                    <span>{formatDate(order.delivery_date)}</span>
                    <span>{formatOrderStatus(order)}</span>
                    <span>{formatCurrency(order.price)}</span>
                    <div className="inline-actions">
                      <a
                        href={`${apiBase}/service-orders/${order.service_order_id}/pdf`}
                        rel="noreferrer"
                        target="_blank"
                      >
                        PDF
                      </a>
                      <a
                        href={buildAddressMapLink(order)}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Mapa
                      </a>
                    </div>
                  </div>
                </article>
              ))}
              {!orders.length ? (
                <p className="empty-state">Nenhuma ordem cadastrada ainda.</p>
              ) : null}
            </div>
          </article>
        </div>
      </div>
    </SectionCard>
  );
}
