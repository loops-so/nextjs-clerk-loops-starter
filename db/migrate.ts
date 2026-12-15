import { loadEnvConfig } from "@next/env";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from "./index";

loadEnvConfig(process.cwd());
const database = db();
migrate(database, { migrationsFolder: "drizzle" }).finally(() => database.$client.end());
