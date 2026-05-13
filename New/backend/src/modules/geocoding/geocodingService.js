import axios from "axios";
import { HttpError } from "../../utils/httpError.js";
import {
  buildGoogleSearchLink,
  buildMapEmbedLink,
  buildMapViewLink
} from "../../utils/mapLinks.js";

function normalizePostalCode(postalCode) {
  return postalCode.replace(/\D/g, "");
}

function formatAddressFromPostalCode(data) {
  const parts = [data.logradouro, data.bairro, `${data.localidade} - ${data.uf}`].filter(
    Boolean
  );

  return parts.join(", ");
}

function formatGeocodingAddressFromPostalCode(data) {
  const parts = [data.logradouro, `${data.localidade} - ${data.uf}`, "Brasil"].filter(
    Boolean
  );

  return parts.join(", ");
}

function sanitizeAddressSegment(segment) {
  return segment
    .replace(/\b(condominio|condomínio|residencial|loteamento|bairro)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildAddressVariants(address) {
  const normalized = address.replace(/\s+/g, " ").trim();
  const rawParts = normalized
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const simplifiedParts = rawParts.map(sanitizeAddressSegment).filter(Boolean);
  const cityState = simplifiedParts.at(-1) || rawParts.at(-1) || "";
  const street = simplifiedParts[0] || rawParts[0] || normalized;

  const variants = [
    normalized,
    normalized.includes("Brasil") ? normalized : `${normalized}, Brasil`,
    simplifiedParts.join(", "),
    simplifiedParts.length ? `${street}, ${cityState}` : "",
    simplifiedParts.length ? `${street}, ${cityState}, Brasil` : "",
    cityState,
    cityState ? `${cityState}, Brasil` : ""
  ];

  return [...new Set(variants.map((value) => value.trim()).filter(Boolean))];
}

async function requestGeocoding(address) {
  const response = await axios.get("https://nominatim.openstreetmap.org/search", {
    params: {
      q: address,
      format: "jsonv2",
      limit: 1,
      addressdetails: 1,
      countrycodes: "br"
    },
    headers: {
      "User-Agent": "ZabaEntulhos/1.0",
      "Accept-Language": "pt-BR,pt;q=0.9"
    },
    timeout: 15000
  });

  return response.data?.[0] || null;
}

async function requestPostalCode(postalCode) {
  const response = await axios.get(`https://viacep.com.br/ws/${postalCode}/json/`, {
    timeout: 15000
  });

  return response.data || null;
}

export async function geocodeAddress(address) {
  const variants = buildAddressVariants(address);
  let result = null;

  for (const variant of variants) {
    result = await requestGeocoding(variant);

    if (result) {
      break;
    }
  }

  if (!result) {
    throw new HttpError(
      "Nao foi possivel localizar este endereco. Revise o texto informado.",
      400
    );
  }

  return {
    latitude: Number(result.lat),
    longitude: Number(result.lon),
    displayName: result.display_name || address
  };
}

export async function previewAddress(address) {
  const location = await geocodeAddress(address);

  return {
    ...location,
    mapViewLink: buildMapViewLink(location.latitude, location.longitude),
    mapEmbedLink: buildMapEmbedLink(location.latitude, location.longitude),
    googleSearchLink: buildGoogleSearchLink(
      address,
      location.latitude,
      location.longitude
    )
  };
}

export async function lookupPostalCode(postalCode) {
  const normalizedPostalCode = normalizePostalCode(postalCode);

  if (!/^\d{8}$/.test(normalizedPostalCode)) {
    throw new HttpError("Informe um CEP valido com 8 digitos.", 400);
  }

  const result = await requestPostalCode(normalizedPostalCode);

  if (!result || result.erro) {
    throw new HttpError("Nao foi possivel localizar este CEP.", 404);
  }

  return {
    postalCode: result.cep || postalCode,
    street: result.logradouro || "",
    neighborhood: result.bairro || "",
    city: result.localidade || "",
    state: result.uf || "",
    complement: result.complemento || "",
    ibge: result.ibge || "",
    suggestedAddress: formatAddressFromPostalCode(result),
    geocodingAddress: formatGeocodingAddressFromPostalCode(result)
  };
}
