import "server-only";

import { cookies } from "next/headers";
import { COMPANY_COOKIE, DEFAULT_COMPANY_ID, isCompanyId } from "@/lib/companies";
import { runWithCompany } from "@/db";

/** Runs a server page or layout in the database context selected by the active company cookie. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withActiveCompany<T extends (...args: any[]) => any>(Page: T) {
  return async function ActiveCompanyPage(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
    const raw = (await cookies()).get(COMPANY_COOKIE)?.value;
    const companyId = isCompanyId(raw) ? raw : DEFAULT_COMPANY_ID;
    return runWithCompany(companyId, async () => await Page(...args));
  };
}
