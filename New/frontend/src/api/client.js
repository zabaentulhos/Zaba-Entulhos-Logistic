import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3333/api"
});

export async function createService(payload) {
  const { data } = await api.post("/services", payload);
  return data;
}

export async function previewLocation(address) {
  const { data } = await api.get("/location-preview", {
    params: { address }
  });
  return data;
}

export async function lookupPostalCode(cep) {
  const { data } = await api.get(`/postal-code/${cep}`);
  return data;
}

export async function listServiceOrders(params = {}) {
  const { data } = await api.get("/service-orders", { params });
  return data;
}

export async function settleServiceOrder(serviceOrderId, payload = {}) {
  const { data } = await api.patch(`/service-orders/${serviceOrderId}/settle`, payload);
  return data;
}

export async function getOptimizedRoute(date) {
  const { data } = await api.get("/route-optimization", {
    params: { date }
  });
  return data;
}

export async function getFinanceDashboard(params = {}) {
  const { data } = await api.get("/finance/dashboard", { params });
  return data;
}

export async function createExpense(payload) {
  const { data } = await api.post("/finance/expenses", payload);
  return data;
}
