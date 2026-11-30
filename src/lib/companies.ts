export const COMPANIES = [
  { id: "nba_alco", name: "NBA Alco", schema: "NBA_Alco" },
  { id: "nba_glass", name: "NBA Glass", schema: "NBA_Glass" },
  { id: "ghani_packages", name: "Ghani Packages", schema: "Ghani packages" },
] as const;

export type CompanyId = (typeof COMPANIES)[number]["id"];

export const COMPANY_COOKIE = "active_company";
export const DEFAULT_COMPANY_ID: CompanyId = "nba_alco";

export function isCompanyId(value: string | undefined | null): value is CompanyId {
  return COMPANIES.some((c) => c.id === value);
}

export function getCompanyConfig(id?: string | null) {
  return COMPANIES.find((c) => c.id === id) ?? COMPANIES[0];
}
