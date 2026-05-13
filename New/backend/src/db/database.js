import pg from "pg";
import { env } from "../config/env.js";
import { createMemoryPool } from "./memoryDatabase.js";

const { Pool } = pg;

let poolInstance = null;

export let pool = null;

export async function initializeDatabase() {
  if (poolInstance) {
    pool = poolInstance;
    return poolInstance;
  }

  poolInstance = env.useInMemoryDb
    ? await createMemoryPool()
    : new Pool({
        connectionString: env.databaseUrl
      });

  pool = poolInstance;
  return poolInstance;
}

export async function query(text, params = []) {
  if (!pool) {
    await initializeDatabase();
  }

  return pool.query(text, params);
}

export async function connect() {
  if (!pool) {
    await initializeDatabase();
  }

  return pool.connect();
}

export async function withTransaction(callback) {
  const client = await connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
