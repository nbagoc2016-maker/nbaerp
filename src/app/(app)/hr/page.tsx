import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

function HrIndexPage() {
  redirect("/hr/employees");
}

export default withActiveCompany(HrIndexPage);
