import type { FieldDef, FormTemplate } from "@/types/domain";
import type { FormRecord } from "@/types/domain";

/** Filtro sobre un campo dinámico (valores en record.values). */
export type DynamicFilterOp = "eq" | "contains" | "neq" | "gte" | "lte" | "empty" | "notEmpty";

export type DynamicFilter = {
  fieldId: string;
  op: DynamicFilterOp;
  value: string;
};

export type BaseFilter = {
  /** filtro por id de plantilla; vacío = todos los publicados */
  templateId: string;
  /** texto en createdByName o createdBy */
  creatorContains: string;
  /** ISO date yyyy-mm-dd desde */
  dateFrom: string;
  /** ISO date yyyy-mm-dd hasta */
  dateTo: string;
  status: "all" | FormRecord["status"];
};

export type ReportMetric =
  | { kind: "count" }
  | { kind: "sum"; fieldId: string }
  | { kind: "avg"; fieldId: string };

export type SavedReportDefinition = {
  id: string;
  name: string;
  createdAt: string;
  templateId: string;
  dynamicFilters: DynamicFilter[];
  groupByFieldId: string;
  metric: ReportMetric;
  visibleFieldIds: string[];
};

export function fieldDefById(template: FormTemplate): Map<string, FieldDef> {
  return new Map(template.fields.map((f) => [f.id, f]));
}

export function reportableFields(template: FormTemplate): FieldDef[] {
  return template.fields.filter((f) => f.type !== "heading");
}

export function defaultVisibleFieldIds(template: FormTemplate, max = 6): string[] {
  const rf = reportableFields(template);
  return rf.slice(0, max).map((f) => f.id);
}
