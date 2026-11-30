"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { COMPANIES, type CompanyId } from "@/lib/companies";
import { switchCompanyAction } from "@/server/company-actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function CompanySwitcher({ activeCompanyId }: { activeCompanyId: CompanyId }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = COMPANIES.find((c) => c.id === activeCompanyId) ?? COMPANIES[0];

  const handleSelect = (id: CompanyId) => {
    if (id === activeCompanyId) return;
    startTransition(async () => {
      await switchCompanyAction(id);
      router.refresh();
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5" disabled={pending}>
          <Building2 className="size-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">{current.name}</span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Switch Company</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {COMPANIES.map((c) => (
          <DropdownMenuItem key={c.id} onClick={() => handleSelect(c.id)} className="justify-between">
            <span>{c.name}</span>
            {c.id === activeCompanyId && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
