import { generateServiceOrderPdf } from "./serviceOrderPdf.js";
import { getServiceOrderById } from "../services/serviceService.js";

export async function downloadServiceOrderPdf(request, response, next) {
  try {
    const order = await getServiceOrderById(request.params.id);
    const pdfBuffer = await generateServiceOrderPdf(order);

    response.setHeader("Content-Type", "application/pdf");
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="${order.order_number}.pdf"`
    );

    return response.send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
}

