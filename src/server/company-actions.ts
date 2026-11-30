"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { COMPANY_COOKIE, isCompanyId } from "@/lib/companies";

export async function switchCompanyAction(companyId: string) {
  if (!isCompanyId(companyId)) {
    throw new Error("Invalid company selected");
  }
  const store = await cookies();
  store.set(COMPANY_COOKIE, companyId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/", "layout");
}
