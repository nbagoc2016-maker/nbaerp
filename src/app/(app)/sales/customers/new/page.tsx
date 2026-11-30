import { PageHeader } from "@/components/app/page-header";
import { withActiveCompany } from "@/server/with-active-company";
import { CustomerForm } from "@/components/sales/customer-form";
import { requirePermission } from "@/server/auth";

async function NewCustomerPage() {
  await requirePermission("parties.manage");
  return (
    <>
      <PageHeader title="New customer" description="Add someone you sell to. An opening balance is posted to the books once." backHref="/sales/customers" />
      <CustomerForm />
    </>
  );
}

export default withActiveCompany(NewCustomerPage);
