import { formatCurrency } from "../utils";

export function MetricCard({ label, value, tone = "neutral" }) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <span>{label}</span>
      <strong>{formatCurrency(value)}</strong>
    </article>
  );
}
