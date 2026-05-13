import { useEffect, useState } from "react";
import {
  createExpense,
  getFinanceDashboard,
  listServiceOrders,
  settleServiceOrder
} from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { SectionCard } from "../components/SectionCard";
import {
  expenseCategoryLabels,
  getDocumentLabel,
  formatDocument,
  formatCurrency,
  formatDate,
  formatOrderStatus,
  serviceTypeLabels
} from "../utils";

function buildDefaultFilters() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: today.toISOString().slice(0, 10)
  };
}

export function FinanceiroPage() {
  const [filters, setFilters] = useState(buildDefaultFilters);
  const [dashboard, setDashboard] = useState(null);
  const [openOrders, setOpenOrders] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [settlingOrderId, setSettlingOrderId] = useState(null);
  const [expenseForm, setExpenseForm] = useState({
    description: "",
    amount: "",
    entryDate: new Date().toISOString().slice(0, 10),
    category: "fuel"
  });

  async function loadDashboard(nextFilters = filters) {
    setLoading(true);
    setFeedback("");

    try {
      const [dashboardData, orders] = await Promise.all([
        getFinanceDashboard(nextFilters),
        listServiceOrders(nextFilters)
      ]);

      setDashboard(dashboardData);
      setOpenOrders(
        orders.filter(
          (order) => !order.income_confirmed || order.status !== "completed"
        )
      );
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
          "Nao foi possivel carregar o dashboard financeiro."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard(filters);
  }, []);

  async function handleExpenseSubmit(event) {
    event.preventDefault();
    setFeedback("");

    try {
      await createExpense({
        ...expenseForm,
        amount: Number(expenseForm.amount)
      });
      setExpenseForm((current) => ({
        ...current,
        description: "",
        amount: ""
      }));
      setFeedback("Despesa cadastrada com sucesso.");
      await loadDashboard(filters);
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
          "Nao foi possivel salvar a despesa."
      );
    }
  }

  async function handleSettleOrder(order) {
    setSettlingOrderId(order.service_order_id);
    setFeedback("");

    try {
      await settleServiceOrder(order.service_order_id, {
        confirmedBy: "Proprietario"
      });
      setFeedback(
        `Ordem ${order.order_number} baixada com sucesso e lucro confirmado.`
      );
      await loadDashboard(filters);
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
          "Nao foi possivel dar baixa nesta ordem."
      );
    } finally {
      setSettlingOrderId(null);
    }
  }

  return (
    <SectionCard
      eyebrow="Modulo 3"
      title="Gestao financeira"
      description="Acompanhe receitas geradas pelas ordens, registre despesas operacionais e confirme o lucro real quando o proprietario der baixa nas ordens."
    >
      <div className="toolbar-grid">
        <label className="field">
          <span>Inicio</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                startDate: event.target.value
              }))
            }
          />
        </label>

        <label className="field">
          <span>Fim</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                endDate: event.target.value
              }))
            }
          />
        </label>

        <button
          className="primary-button"
          disabled={loading}
          onClick={() => loadDashboard(filters)}
        >
          {loading ? "Atualizando..." : "Filtrar periodo"}
        </button>
      </div>

      <div className="metrics-grid">
        <MetricCard
          label="Receitas confirmadas"
          value={dashboard?.totals?.totalIncome || 0}
          tone="income"
        />
        <MetricCard
          label="Receitas pendentes"
          value={dashboard?.totals?.pendingIncome || 0}
          tone="neutral"
        />
        <MetricCard
          label="Saidas"
          value={dashboard?.totals?.totalExpense || 0}
          tone="expense"
        />
        <MetricCard
          label="Lucro"
          value={dashboard?.totals?.profit || 0}
          tone="profit"
        />
      </div>

      {feedback ? <p className="feedback">{feedback}</p> : null}

      <div className="three-columns">
        <form className="panel form-panel" onSubmit={handleExpenseSubmit}>
          <h3>Lancar despesa</h3>

          <label className="field">
            <span>Descricao</span>
            <input
              value={expenseForm.description}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  description: event.target.value
                }))
              }
              required
            />
          </label>

          <label className="field">
            <span>Categoria</span>
            <select
              value={expenseForm.category}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  category: event.target.value
                }))
              }
            >
              <option value="fuel">Combustivel</option>
              <option value="maintenance">Manutencao</option>
              <option value="employees">Funcionarios</option>
              <option value="others">Outros</option>
            </select>
          </label>

          <label className="field">
            <span>Data</span>
            <input
              type="date"
              value={expenseForm.entryDate}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  entryDate: event.target.value
                }))
              }
              required
            />
          </label>

          <label className="field">
            <span>Valor</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={expenseForm.amount}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  amount: event.target.value
                }))
              }
              required
            />
          </label>

          <button className="secondary-button" type="submit">
            Registrar despesa
          </button>
        </form>

        <article className="panel">
          <h3>Saidas por categoria</h3>
          <div className="category-list">
            {dashboard?.expensesByCategory?.map((item) => (
              <div className="category-row" key={item.category}>
                <span>{expenseCategoryLabels[item.category] || "Receitas"}</span>
                <strong>{formatCurrency(item.total)}</strong>
              </div>
            ))}
            {!dashboard?.expensesByCategory?.length ? (
              <p className="empty-state">Nenhum lancamento encontrado.</p>
            ) : null}
          </div>
        </article>

        <article className="panel">
          <h3>Fluxo de caixa</h3>
          <div className="cash-flow-list">
            {dashboard?.dailyFlow?.map((item) => (
              <div className="cash-flow-row" key={item.date}>
                <div>
                  <strong>{formatDate(item.date)}</strong>
                  <span>
                    Confirmadas {formatCurrency(item.income)} | Pendentes{" "}
                    {formatCurrency(item.pendingIncome)} | Saidas{" "}
                    {formatCurrency(item.expense)}
                  </span>
                </div>
                <strong>{formatCurrency(item.balance)}</strong>
              </div>
            ))}
            {!dashboard?.dailyFlow?.length ? (
              <p className="empty-state">Nenhum fluxo no periodo informado.</p>
            ) : null}
          </div>
        </article>
      </div>

      <article className="panel">
        <div className="panel__head">
          <div>
            <h3>Baixa de ordens e confirmacao do lucro</h3>
            <p className="field-hint">
              Quando o proprietario confirmar a baixa, a receita entra no lucro automaticamente.
            </p>
          </div>
          <span className="badge">Proprietario</span>
        </div>

        <div className="order-list">
          {openOrders.map((order) => (
            <article className="order-item order-item--actions" key={order.service_order_id}>
              <div>
                <strong>{order.order_number}</strong>
                <span>{order.customer_name}</span>
                <span>
                  {getDocumentLabel(order.customer_document)}{" "}
                  {formatDocument(order.customer_document)}
                </span>
                <span>
                  {serviceTypeLabels[order.service_type]} | {order.address}
                </span>
              </div>
              <div className="order-item__side">
                <span>{formatDate(order.delivery_date)}</span>
                <span>{formatOrderStatus(order)}</span>
                <strong>{formatCurrency(order.price)}</strong>
                <button
                  className="secondary-button"
                  disabled={settlingOrderId === order.service_order_id}
                  onClick={() => handleSettleOrder(order)}
                  type="button"
                >
                  {settlingOrderId === order.service_order_id
                    ? "Confirmando..."
                    : "Dar baixa e confirmar lucro"}
                </button>
              </div>
            </article>
          ))}
          {!openOrders.length ? (
            <p className="empty-state">
              Nenhuma ordem pendente de baixa no periodo selecionado.
            </p>
          ) : null}
        </div>
      </article>

      <article className="panel">
        <h3>Lancamentos recentes</h3>
        <div className="order-list">
          {dashboard?.recentEntries?.map((entry) => (
            <article className="order-item" key={entry.id}>
              <div>
                <strong>{entry.description}</strong>
                <span>
                  {entry.entry_type === "income"
                    ? "Receita"
                    : expenseCategoryLabels[entry.expense_category]}
                </span>
                <span>
                  {entry.entry_type === "income"
                    ? entry.is_confirmed
                      ? "Receita confirmada"
                      : "Receita pendente"
                    : "Despesa confirmada"}
                </span>
              </div>
              <div>
                <span>{formatDate(entry.entry_date)}</span>
                <span>{formatCurrency(entry.amount)}</span>
              </div>
            </article>
          ))}
          {!dashboard?.recentEntries?.length ? (
            <p className="empty-state">Sem movimentacoes recentes.</p>
          ) : null}
        </div>
      </article>
    </SectionCard>
  );
}
