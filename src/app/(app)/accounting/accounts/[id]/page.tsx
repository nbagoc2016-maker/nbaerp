import { redirect } from "next/navigation";
import { withActiveCompany } from "@/server/with-active-company";

// An account's page is its ledger
async function AccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/accounting/ledger?account=${encodeURIComponent(id)}`);
}

export default withActiveCompany(AccountPage);
