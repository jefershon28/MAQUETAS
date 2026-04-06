import type { SavedReportDefinition } from "./reportsTypes";

const KEY = "erp_report_definitions_v1";

export function loadSavedReports(): SavedReportDefinition[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const p = JSON.parse(raw) as SavedReportDefinition[];
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

export function saveSavedReports(list: SavedReportDefinition[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}
