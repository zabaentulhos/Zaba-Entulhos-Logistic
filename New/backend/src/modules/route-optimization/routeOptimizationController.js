import { serviceDateQuerySchema } from "../services/serviceSchemas.js";
import { optimizeRouteByDate } from "./routeOptimizationService.js";

export async function getOptimizedRoute(request, response, next) {
  try {
    const { date } = serviceDateQuerySchema.parse(request.query);
    const route = await optimizeRouteByDate(date);
    return response.json(route);
  } catch (error) {
    return next(error);
  }
}

