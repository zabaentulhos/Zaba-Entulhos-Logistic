import { z } from "zod";
import { lookupPostalCode, previewAddress } from "./geocodingService.js";

const addressPreviewSchema = z.object({
  address: z.string().min(5)
});

const postalCodeLookupSchema = z.object({
  cep: z.string().min(8)
});

export async function getAddressPreview(request, response, next) {
  try {
    const { address } = addressPreviewSchema.parse(request.query);
    const preview = await previewAddress(address);
    return response.json(preview);
  } catch (error) {
    return next(error);
  }
}

export async function getAddressByPostalCode(request, response, next) {
  try {
    const { cep } = postalCodeLookupSchema.parse(request.params);
    const address = await lookupPostalCode(cep);
    return response.json(address);
  } catch (error) {
    return next(error);
  }
}
