import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { newDb } from "pg-mem";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const backendDir = path.resolve(currentDir, "..", "..");

export async function createMemoryPool() {
  const db = newDb({
    autoCreateForeignKeyIndices: true
  });

  db.public.registerFunction({
    name: "gen_random_uuid",
    returns: "uuid",
    impure: true,
    implementation: () => randomUUID()
  });

  const schemaPath = path.resolve(backendDir, "schema.sql");
  const schema = await readFile(schemaPath, "utf8");
  const sanitizedSchema = schema.replace(
    /CREATE EXTENSION IF NOT EXISTS "pgcrypto";/g,
    ""
  );

  db.public.none(sanitizedSchema);

  const adapter = db.adapters.createPg();
  return new adapter.Pool();
}
