import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

// /sales has no screen of its own; the invoice list is the natural landing page.
function SalesIndex() {
  redirect("/sales/invoices");
}

export default withActiveCompany(SalesIndex);
