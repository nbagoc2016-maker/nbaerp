import { PageHeader } from "@/components/app/page-header";
import { withActiveCompany } from "@/server/with-active-company";
import { WarehouseForm } from "@/components/inventory/warehouse-forms";
import { requirePermission } from "@/server/auth";

async function NewWarehousePage() {
  await requirePermission("inventory.warehouses");
  return (
    <>
      <PageHeader title="New warehouse" description="A store, shop or transit location that holds stock." backHref="/inventory/warehouses" />
      <div className="max-w-4xl">
        <WarehouseForm initial={{ code: "", name: "", type: "warehouse", address: "", phone: "", managerName: "", isDefault: false, isActive: true }} />
      </div>
    </>
  );
}

export default withActiveCompany(NewWarehousePage);
