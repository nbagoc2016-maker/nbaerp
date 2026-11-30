import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { cookies } from "next/headers";
import { COMPANY_COOKIE, DEFAULT_COMPANY_ID, getCompanyConfig, isCompanyId, type CompanyId } from "@/lib/companies";
import { createDb, type DB } from "./client";

export type { DB, Tx, DbOrTx } from "./client";
export { schema } from "./client";

// One connection pool / embedded Postgres per company schema, kept on globalThis so dev hot reloads reuse it.
const globalForDb = globalThis as unknown as {
  __shusuiDbs?: Partial<Record<CompanyId, DB>>;
  __shusuiCompanyAls?: AsyncLocalStorage<CompanyId>;
};

function getCompanyAls(): AsyncLocalStorage<CompanyId> {
  return (globalForDb.__shusuiCompanyAls ??= new AsyncLocalStorage<CompanyId>());
}

export function enterCompanyContext(companyId: CompanyId) {
  getCompanyAls().enterWith(companyId);
}

export function runWithCompany<T>(companyId: CompanyId, fn: () => T): T {
  return getCompanyAls().run(companyId, fn);
}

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
    const activeCompanyId = getCompanyAls().getStore() ?? DEFAULT_COMPANY_ID;
    const real = getCompanyDb(activeCompanyId);
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
