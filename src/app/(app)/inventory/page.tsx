import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

function InventoryIndex() {
  redirect("/inventory/products");
}

export default withActiveCompany(InventoryIndex);
