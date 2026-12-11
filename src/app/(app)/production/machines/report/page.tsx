import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { MonthPicker } from "@/components/hr/url-pickers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney, monthLabel, today } from "@/lib/format";
import { requirePermission } from "@/server/auth";
import { machineDailyProductionGrid, machineProductionReport } from "@/server/queries/production";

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

  const [summary, grid] = await Promise.all([
    machineProductionReport({ from, to }),
    machineDailyProductionGrid(month),
  ]);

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

      <Card>
        <CardHeader>
          <CardTitle>Daily Production Grid ({monthLabel(month)})</CardTitle>
          <CardDescription>Completed work order output quantity per machine for each day of the month.</CardDescription>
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

      <Card>
        <CardHeader>
          <CardTitle>Monthly Summary</CardTitle>
          <CardDescription>Aggregated work orders, output, and manufacturing cost per machine.</CardDescription>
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
