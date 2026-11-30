import { cookies } from "next/headers";
import { withActiveCompany } from "@/server/with-active-company";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { Topbar } from "@/components/shell/topbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { COMPANY_COOKIE, DEFAULT_COMPANY_ID, isCompanyId } from "@/lib/companies";
import { requireUser } from "@/server/auth";
import { getCompany } from "@/server/queries/company";

async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const company = await getCompany();
  const cookieStore = await cookies();
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const rawCompany = cookieStore.get(COMPANY_COOKIE)?.value;
  const activeCompanyId = isCompanyId(rawCompany) ? rawCompany : DEFAULT_COMPANY_ID;

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <AppSidebar permissions={user.permissions} companyName={company.name} />
      <SidebarInset className="min-w-0">
        <Topbar user={user} activeCompanyId={activeCompanyId} />
        <main className="flex-1 px-4 py-5 md:px-6 lg:px-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default withActiveCompany(AppLayout);
