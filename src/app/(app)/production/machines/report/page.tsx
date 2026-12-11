import Link from "next/link";
import { cookies } from "next/headers";
import { PageHeader } from "@/components/app/page-header";
import { MonthPicker } from "@/components/hr/url-pickers";
import { PrintTableButton } from "@/components/production/print-table-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { runWithCompany } from "@/db";
import { COMPANY_COOKIE, DEFAULT_COMPANY_ID, isCompanyId } from "@/lib/companies";
import { formatMoney, monthLabel, today } from "@/lib/format";
import { requirePermission } from "@/server/auth";
import { machineDailyProductionGrid, machineMonthlyWorkOrderBars, machineProductionReport } from "@/server/queries/production";

export default async function MachineReportPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requirePermission("production.view");
  const sp = await searchParams;
  const month = sp.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.month) ? sp.month : today().slice(0, 7);

  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const from = `${month}-01`;
  const to = `${month}-${String(daysInMonth).padStart(2, "0")}`;

  const rawCompany = (await cookies()).get(COMPANY_COOKIE)?.value;
  const companyId = isCompanyId(rawCompany) ? rawCompany : DEFAULT_COMPANY_ID;

  const [summary, grid, bars] = await runWithCompany(companyId, () =>
    Promise.all([
      machineProductionReport({ from, to }),
      machineDailyProductionGrid(month),
      machineMonthlyWorkOrderBars(month),
    ])
  );

  const byMachineDay = new Map<string, number>();
  const machineTotals = new Map<string, { qty: number; orders: number; cost: number }>();

  for (const r of grid.dailyRows) {
    if (!r.machineTypeId) continue;
    const dayNum = Number(r.day.slice(8, 10));
    const qty = Number(r.producedQty ?? 0);
    byMachineDay.set(`${r.machineTypeId}:${dayNum}`, (byMachineDay.get(`${r.machineTypeId}:${dayNum}`) ?? 0) + qty);

    const prev = machineTotals.get(r.machineTypeId) ?? { qty: 0, orders: 0, cost: 0 };
    machineTotals.set(r.machineTypeId, {
      qty: prev.qty + qty,
      orders: prev.orders + Number(r.workOrderCount ?? 0),
      cost: prev.cost + Number(r.totalCost ?? 0),
    });
  }

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Machine Production Report"
        description={`${monthLabel(month)} · Daily & monthly production output by machine type.`}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/production/machines">Manage Machine Types</Link>
          </Button>
        }
      />

      <div className="flex items-center gap-3">
        <MonthPicker value={month} />
      </div>

      <Card id="print-wo-schedule">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Work Order Schedule ({monthLabel(month)})</CardTitle>
            <CardDescription>Horizontal bar from work order start date to completion/due date.</CardDescription>
          </div>
          <PrintTableButton targetId="print-wo-schedule" />
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 bg-card z-10 min-w-[200px]">Work Order / Machine</TableHead>
                {days.map((d) => (
                  <TableHead key={d} className="text-center min-w-[28px] px-0.5 text-xs">
                    {d}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {bars.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={days.length + 1} className="h-20 text-center text-muted-foreground">
                    No work orders scheduled in {monthLabel(month)}.
                  </TableCell>
                </TableRow>
              ) : (
                bars.map((wo) => {
                  const sDay = wo.startDate < from ? 1 : Number(wo.startDate.slice(8, 10));
                  const eDay = wo.endDate > to ? daysInMonth : Number(wo.endDate.slice(8, 10));
                  const span = Math.max(1, eDay - sDay + 1);
                  const barColor =
                    wo.status === "completed"
                      ? "bg-emerald-600 text-white"
                      : wo.status === "confirmed"
                      ? "bg-blue-600 text-white"
                      : "bg-amber-500 text-white";

                  return (
                    <TableRow key={wo.id}>
                      <TableCell className="sticky left-0 bg-card z-10 py-2">
                        <Link href={`/production/orders/${wo.id}`} className="font-medium hover:underline text-xs block">
                          {wo.number} · {wo.productName}
                        </Link>
                        <span className="text-[11px] text-muted-foreground">
                          {wo.machineName ?? "Unassigned"} ({wo.startDate} → {wo.endDate})
                        </span>
                      </TableCell>
                      {sDay > 1 && <TableCell colSpan={sDay - 1} className="p-0" />}
                      <TableCell colSpan={span} className="px-0.5 py-1.5">
                        <Link
                          href={`/production/orders/${wo.id}`}
                          title={`${wo.number}: ${wo.startDate} to ${wo.endDate} (${wo.status})`}
                          className={`block h-6 rounded px-2 text-[11px] leading-6 font-medium truncate ${barColor}`}
                        >
                          {wo.number} ({wo.status === "completed" ? wo.producedQty : wo.targetQty})
                        </Link>
                      </TableCell>
                      {eDay < daysInMonth && <TableCell colSpan={daysInMonth - eDay} className="p-0" />}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card id="print-daily-grid">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Daily Production Grid ({monthLabel(month)})</CardTitle>
            <CardDescription>Completed work order output quantity per machine for each day of the month.</CardDescription>
          </div>
          <PrintTableButton targetId="print-daily-grid" />
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 bg-card z-10 min-w-[180px]">Machine</TableHead>
                {days.map((d) => (
                  <TableHead key={d} className="text-right min-w-[44px] px-2 text-xs">
                    {d}
                  </TableHead>
                ))}
                <TableHead className="text-right min-w-[80px] font-semibold">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grid.machines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={days.length + 2} className="h-24 text-center text-muted-foreground">
                    No machine types configured yet.
                  </TableCell>
                </TableRow>
              ) : (
                grid.machines.map((machine) => {
                  const total = machineTotals.get(machine.id)?.qty ?? 0;
                  return (
                    <TableRow key={machine.id}>
                      <TableCell className="sticky left-0 bg-card z-10 font-medium">
                        <div>{machine.name}</div>
                        <div className="text-xs text-muted-foreground">{machine.code}</div>
                      </TableCell>
                      {days.map((d) => {
                        const val = byMachineDay.get(`${machine.id}:${d}`) ?? 0;
                        return (
                          <TableCell
                            key={d}
                            className={`text-right px-2 tabular text-xs ${
                              val > 0 ? "font-medium text-foreground" : "text-muted-foreground/40"
                            }`}
                          >
                            {val > 0 ? val : "—"}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-right font-semibold tabular">{total}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card id="print-monthly-summary">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Monthly Summary</CardTitle>
            <CardDescription>Aggregated work orders, output, and manufacturing cost per machine.</CardDescription>
          </div>
          <PrintTableButton targetId="print-monthly-summary" />
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Machine Type</TableHead>
                <TableHead className="text-right">Work Orders</TableHead>
                <TableHead className="text-right">Produced Qty</TableHead>
                <TableHead className="text-right">Material Cost</TableHead>
                <TableHead className="text-right">Total Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">
                    No production recorded for {monthLabel(month)}.
                  </TableCell>
                </TableRow>
              ) : (
                summary.map((row) => (
                  <TableRow key={row.machineTypeId}>
                    <TableCell className="font-mono text-xs">{row.machineCode}</TableCell>
                    <TableCell className="font-medium">{row.machineName}</TableCell>
                    <TableCell className="text-right tabular">{row.workOrderCount}</TableCell>
                    <TableCell className="text-right tabular">{Number(row.totalProducedQty ?? 0)}</TableCell>
                    <TableCell className="text-right tabular">{formatMoney(Number(row.totalMaterialCost ?? 0))}</TableCell>
                    <TableCell className="text-right font-semibold tabular">{formatMoney(Number(row.totalCost ?? 0))}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
