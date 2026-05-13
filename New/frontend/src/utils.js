export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) {
    return "-";
  }

  const datePortion =
    typeof value === "string"
      ? value.slice(0, 10)
      : `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(
          2,
          "0"
        )}-${String(value.getUTCDate()).padStart(2, "0")}`;
  const match = datePortion.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return "-";
  }

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC"
  }).format(date);
}

export const serviceTypeLabels = {
  dumpster_rental: "Locacao de tambores",
  material_removal: "Retirada de material",
  cleaning: "Limpeza"
};

export const expenseCategoryLabels = {
  fuel: "Combustivel",
  maintenance: "Manutencao",
  employees: "Funcionarios",
  others: "Outros"
};

export const optimizationSourceLabels = {
  google_maps_directions_api: "Google Maps Directions",
  osrm_fastest_route: "Trajeto mais rapido do dia",
  roteirizacao_local: "Roteirizacao local"
};

export function formatCpf(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);

  if (digits.length !== 11) {
    return value || "-";
  }

  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

export function formatCnpj(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 14);

  if (digits.length !== 14) {
    return value || "-";
  }

  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
}

export function formatDocument(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (digits.length === 11) {
    return formatCpf(value);
  }

  if (digits.length === 14) {
    return formatCnpj(value);
  }

  return value || "-";
}

export function getDocumentLabel(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (digits.length === 11) {
    return "CPF";
  }

  if (digits.length === 14) {
    return "CNPJ";
  }

  return "CPF ou CNPJ";
}

export function formatOrderStatus(order) {
  if (order?.income_confirmed) {
    return "Baixada";
  }

  if (order?.status === "completed") {
    return "Concluida";
  }

  return "Pendente";
}
