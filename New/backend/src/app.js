import cors from "cors";
import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { env } from "./config/env.js";
import { router } from "./routes/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.frontendUrl
    })
  );
  app.use(express.json());
  
  // API routes
  app.use("/api", router);
  
  // Servir frontend estático (build de produção)
  const frontendPath = join(__dirname, "../../frontend/dist");
  app.use(express.static(frontendPath));
  
  // Fallback para React Router - serve index.html pra todas as rotas
  app.get("*", (req, res) => {
    if (!req.path.startsWith("/api")) {
      res.sendFile(join(frontendPath, "index.html"));
    }
  });
  
  app.use(errorHandler);

  return app;
}

