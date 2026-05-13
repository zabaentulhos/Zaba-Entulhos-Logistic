import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { registerDomainEventListeners } from "./events/domainEvents.js";
import { initializeDatabase } from "./db/database.js";

const app = createApp();

async function bootstrap() {
  await initializeDatabase();
  registerDomainEventListeners();

  app.listen(env.port, () => {
    console.log(
      `API rodando em ${env.baseUrl} com banco ${
        env.useInMemoryDb ? "em memoria" : "PostgreSQL"
      }`
    );
  });
}

bootstrap().catch((error) => {
  console.error("Falha ao iniciar a aplicacao:", error);
  process.exit(1);
});
