import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

// The purchase orders list doubles as the purchasing hub
function PurchasingPage() {
  redirect("/purchasing/orders");
}

export default withActiveCompany(PurchasingPage);
