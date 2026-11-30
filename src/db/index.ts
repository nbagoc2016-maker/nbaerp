import "server-only";
import { cookies } from "next/headers";
import { COMPANY_COOKIE, DEFAULT_COMPANY_ID, getCompanyConfig, isCompanyId, type CompanyId } from "@/lib/companies";
import { createDb, type DB } from "./client";

export type { DB, Tx, DbOrTx } from "./client";
export { schema } from "./client";

// One connection pool / embedded Postgres per company schema, kept on globalThis so dev hot reloads reuse it.
const globalForDb = globalThis as unknown as { __shusuiDbs?: Partial<Record<CompanyId, DB>> };

export function getCompanyDb(companyId: CompanyId = DEFAULT_COMPANY_ID): DB {
  const store = (globalForDb.__shusuiDbs ??= {});
  if (!store[companyId]) {
    const cfg = getCompanyConfig(companyId);
    store[companyId] = createDb(undefined, cfg.schema).db;
  }
  return store[companyId]!;
}

export async function getActiveDb(): Promise<DB> {
  const raw = (await cookies()).get(COMPANY_COOKIE)?.value;
  const companyId = isCompanyId(raw) ? raw : DEFAULT_COMPANY_ID;
  return getCompanyDb(companyId);
}

export const db: DB = new Proxy({} as DB, {
  get(_target, prop) {
    const real = getCompanyDb(DEFAULT_COMPANY_ID);
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
