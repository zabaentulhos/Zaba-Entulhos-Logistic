import { Router } from "express";
import { getHealth } from "../modules/health/healthController.js";
import {
  getAddressByPostalCode,
  getAddressPreview
} from "../modules/geocoding/geocodingController.js";
import {
  createService,
  listOrders,
  settleOrder,
  runPickupReminders
} from "../modules/services/serviceController.js";
import { downloadServiceOrderPdf } from "../modules/service-orders/serviceOrderController.js";
import { getOptimizedRoute } from "../modules/route-optimization/routeOptimizationController.js";
import { getDashboard, postExpense } from "../modules/finance/financeController.js";

export const router = Router();

router.get("/health", getHealth);
router.get("/location-preview", getAddressPreview);
router.get("/postal-code/:cep", getAddressByPostalCode);
router.post("/services", createService);
router.get("/service-orders", listOrders);
router.patch("/service-orders/:id/settle", settleOrder);
router.get("/service-orders/:id/pdf", downloadServiceOrderPdf);
router.get("/route-optimization", getOptimizedRoute);
router.post("/finance/expenses", postExpense);
router.get("/finance/dashboard", getDashboard);
router.post("/events/pickup-reminders", runPickupReminders);
