import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

function ProductionPage() {
  redirect("/production/orders");
}

export default withActiveCompany(ProductionPage);
