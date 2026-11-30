import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { formatDate } from "@/lib/format";
import type { ComboOption } from "@/components/app/combobox";
import { accountOptions, productOptions, supplierOptions, warehouseOptions } from "./options";
import { productFlags, receivableOrders, returnableBills, unbilledReceipts } from "./purchasing";

/** Lookups shared by the purchasing editors. */
export async function purchaseFormLookups() {
  const [suppliers, warehouses, products, flags] = await Promise.all([supplierOptions(), warehouseOptions(), productOptions({ mode: "purchase" }), productFlags()]);
  return {
    suppliers,
    warehouses,
    products: products.map((p) => ({ ...p, trackBatches: flags[p.id]?.trackBatches ?? false })),
  };
}

export async function receivableOrderOptions(): Promise<ComboOption[]> {
  const rows = await receivableOrders();
  return rows.map((r) => ({ value: r.id, label: `${r.number} · ${r.supplierName}`, hint: formatDate(r.date) }));
}

export async function unbilledReceiptOptions(): Promise<(ComboOption & { supplierId: string })[]> {
  const rows = await unbilledReceipts();
  return rows.map((r) => ({ value: r.id, label: `${r.number} · ${r.supplierName}`, hint: formatDate(r.date), supplierId: r.supplierId }));
}

export async function returnableBillOptions(): Promise<ComboOption[]> {
  const rows = await returnableBills();
  return rows.map((r) => ({ value: r.id, label: `${r.number} · ${r.supplierName}`, hint: formatDate(r.date) }));
}

/** Accounts a non-stock bill line can be charged to (expenses, plus assets such as fixed assets / prepayments). */
export async function billAccountOptions() {
  const rows = await accountOptions(["expense", "asset"]);
  return rows;
}

export async function payableAccountOptions(): Promise<ComboOption[]> {
  const rows = await db.select({ id: s.accounts.id, code: s.accounts.code, name: s.accounts.name }).from(s.accounts).where(and(eq(s.accounts.subtype, "payable"), eq(s.accounts.isGroup, false), eq(s.accounts.isActive, true))).orderBy(asc(s.accounts.code));
  return rows.map((a) => ({ value: a.id, label: `${a.code} · ${a.name}`, hint: a.code }));
}
