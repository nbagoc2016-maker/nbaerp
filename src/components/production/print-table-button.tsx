"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintTableButton({ targetId, label = "Print" }: { targetId?: string; label?: string }) {
  const handlePrint = () => {
    if (!targetId) {
      window.print();
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) {
      window.print();
      return;
    }

    const win = window.open("", "_blank", "width=1100,height=750");
    if (!win) {
      window.print();
      return;
    }

    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((node) => node.outerHTML)
      .join("\n");

    win.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>Print</title>
    ${styles}
    <style>
      @page { size: A4 landscape; margin: 6mm; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { padding: 0; margin: 0; background: #fff; color: #000; }
      button { display: none !important; }
      [class*="overflow-x-auto"] { overflow: visible !important; }
      table { width: 100% !important; table-layout: fixed !important; font-size: 9px !important; border-collapse: collapse !important; }
      th, td { min-width: 0 !important; padding: 3px 2px !important; }
      th:first-child, td:first-child { width: 135px !important; position: static !important; white-space: normal !important; }
    </style>
  </head>
  <body>
    ${el.outerHTML}
    <script>
      window.onload = function () {
        setTimeout(function () { window.print(); window.close(); }, 200);
      };
    </script>
  </body>
</html>`);
    win.document.close();
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handlePrint} className="print:hidden gap-1.5">
      <Printer className="size-4" />
      <span>{label}</span>
    </Button>
  );
}
