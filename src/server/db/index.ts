import { DatabaseProvider } from "./DatabaseProvider";
import { JsonDatabaseProvider } from "./JsonDatabaseProvider";
import { PostgresDatabaseProvider } from "./PostgresDatabaseProvider";

export function getDatabaseProvider(defaultStore: any): DatabaseProvider {
  if (process.env.DATABASE_URL) {
    console.log("Using PostgreSQL Database Provider");
    return new PostgresDatabaseProvider(process.env.DATABASE_URL);
  }
  
  console.log("Using JSON Database Provider (Fallback/Local)");
  return new JsonDatabaseProvider(defaultStore);
}
