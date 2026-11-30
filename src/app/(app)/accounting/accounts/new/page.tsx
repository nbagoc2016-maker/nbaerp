import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

function NewAccountPage() {
  redirect("/accounting/accounts?new=1");
}

export default withActiveCompany(NewAccountPage);
