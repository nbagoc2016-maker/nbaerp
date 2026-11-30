import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

function AccountingIndex() {
  redirect("/accounting/statements");
}

export default withActiveCompany(AccountingIndex);
