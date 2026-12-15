import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function connect(url: string) {
  return drizzle(postgres(url, { prepare: false, max: 1, idle_timeout: 20 }), { schema });
}

let database: ReturnType<typeof connect> | undefined;

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL before using the workspace.");
  return (database ??= connect(url));
}
