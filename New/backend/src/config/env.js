import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3333),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  baseUrl: process.env.BASE_URL || "http://localhost:3333",
  databaseUrl: process.env.DATABASE_URL || "",
  useInMemoryDb:
    process.env.USE_IN_MEMORY_DB === "true" || !process.env.DATABASE_URL,
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || "",
  companyName: process.env.COMPANY_NAME || "Zaba Entulhos",
  companyDocument: process.env.COMPANY_DOCUMENT || "",
  companyPhone: process.env.COMPANY_PHONE || "",
  companyEmail: process.env.COMPANY_EMAIL || "",
  companyAddress: process.env.COMPANY_ADDRESS || "",
  companyLogoUrl: process.env.COMPANY_LOGO_URL || "",
  companyOriginLat: process.env.COMPANY_ORIGIN_LAT
    ? Number(process.env.COMPANY_ORIGIN_LAT)
    : null,
  companyOriginLng: process.env.COMPANY_ORIGIN_LNG
    ? Number(process.env.COMPANY_ORIGIN_LNG)
    : null
};
