import { useEffect, useMemo, useState } from "react";
import { getOptimizedRoute } from "../api/client";
import { SectionCard } from "../components/SectionCard";
import {
  formatCurrency,
  formatDate,
  optimizationSourceLabels,
  serviceTypeLabels
} from "../utils";

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

export function RotasPage() {
  const [date, setDate] = useState(todayInput());
  const [route, setRoute] = useState(null);
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadRoute(selectedDate) {
    setLoading(true);
    setFeedback("");

    try {
      const data = await getOptimizedRoute(selectedDate);
      setRoute(data);
      setSelectedStopId(data.stops?.[0]?.service_id || null);
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
          "Nao foi possivel calcular a rota do dia."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoute(date);
  }, []);

  const selectedStop = useMemo(
    () =>
      route?.stops?.find((stop) => stop.service_id === selectedStopId) ||
      route?.stops?.[0] ||
      null,
    [route, selectedStopId]
  );

  return (
    <SectionCard
      eyebrow="Modulo 2"
      title="Otimizacao de rota"
      description="Agrupe os servicos por dia, gere a melhor sequencia automaticamente e visualize no mapa o local de cada retirada."
    >
      <div className="route-toolbar">
        <label className="field">
          <span>Selecionar dia</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <button
          className="primary-button"
          onClick={() => loadRoute(date)}
          disabled={loading}
        >
          {loading ? "Calculando..." : "Gerar rota"}
        </button>
      </div>

      {feedback ? <p className="feedback">{feedback}</p> : null}

      <div className="two-columns">
        <div className="stack-column">
          <article className="panel highlight-panel">
            <span className="badge">Roteirizacao</span>
            <h3>Resumo da rota</h3>
            <p>
              Total de paradas: <strong>{route?.totalStops || 0}</strong>
            </p>
            <p>
              Distancia estimada:{" "}
              <strong>{route?.routeSummary?.distanceKm || 0} km</strong>
            </p>
            <p>
              Tempo estimado:{" "}
              <strong>{route?.routeSummary?.durationMinutes || 0} min</strong>
            </p>
            <p>
              Fonte da otimizacao:{" "}
              <strong>
                {optimizationSourceLabels[route?.optimizationSource] ||
                  "aguardando consulta"}
              </strong>
            </p>
            {route?.googleRouteLink ? (
              <div className="location-actions">
                <a
                  className="secondary-button"
                  href={route.googleRouteLink}
                  rel="noreferrer"
                  target="_blank"
                >
                  Abrir rota completa
                </a>
              </div>
            ) : (
              <p>Nenhuma rota disponivel para a data selecionada.</p>
            )}
          </article>

          <article className="panel">
            <h3>Paradas do dia</h3>
            <div className="order-list">
              {route?.stops?.map((stop, index) => (
                <article
                  className={`route-stop ${
                    selectedStop?.service_id === stop.service_id
                      ? "route-stop--active"
                      : ""
                  }`}
                  key={`${stop.service_id}-${index}`}
                >
                  <strong>
                    {index + 1}. {stop.customer_name}
                  </strong>
                  <span>
                    {serviceTypeLabels[stop.service_type]} • {stop.stop_type}
                  </span>
                  <span>{stop.address}</span>
                  <span>
                    Entrega {formatDate(stop.delivery_date)} • Retirada{" "}
                    {formatDate(stop.pickup_date)}
                  </span>
                  <span>{formatCurrency(stop.price)}</span>
                  <div className="inline-actions">
                    <button
                      className="ghost-button"
                      onClick={() => setSelectedStopId(stop.service_id)}
                      type="button"
                    >
                      Ver local
                    </button>
                    <a
                      href={stop.pickupRouteLink}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Ir para retirada
                    </a>
                  </div>
                </article>
              ))}
              {!route?.stops?.length ? (
                <p className="empty-state">
                  Nenhum servico encontrado para {formatDate(date)}.
                </p>
              ) : null}
            </div>
          </article>
        </div>

        <article className="panel">
          <h3>Visualizacao do ponto</h3>
          {selectedStop ? (
            <div className="location-preview-card">
              <div className="map-preview">
                <iframe
                  className="map-preview__frame"
                  src={selectedStop.mapEmbedLink}
                  title={`Mapa de ${selectedStop.customer_name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <strong>{selectedStop.customer_name}</strong>
              <span>{selectedStop.address}</span>
              <span>{selectedStop.reference_point || "Sem ponto de referencia"}</span>
              <div className="location-actions">
                <a
                  className="ghost-button"
                  href={selectedStop.mapViewLink}
                  rel="noreferrer"
                  target="_blank"
                >
                  Abrir mapa
                </a>
                <a
                  className="secondary-button"
                  href={selectedStop.pickupRouteLink}
                  rel="noreferrer"
                  target="_blank"
                >
                  Gerar rota
                </a>
              </div>
            </div>
          ) : (
            <p className="empty-state">
              Selecione uma parada para visualizar o local de retirada.
            </p>
          )}
        </article>
      </div>
    </SectionCard>
  );
}
