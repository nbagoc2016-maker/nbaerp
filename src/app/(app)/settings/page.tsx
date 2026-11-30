import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";
import { can, requireUser } from "@/server/auth";

async function SettingsPage() {
  const user = await requireUser();
  if (can(user, "settings.company")) redirect("/settings/company");
  if (can(user, "settings.users")) redirect("/settings/users");
  if (can(user, "settings.audit")) redirect("/settings/audit");
  redirect("/forbidden");
}

export default withActiveCompany(SettingsPage);
