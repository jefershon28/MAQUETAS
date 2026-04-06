import type { FieldDef, FormRecord, FormTemplate } from "@/types/domain";
import type { BaseFilter, DynamicFilter, DynamicFilterOp, ReportMetric } from "./reportsTypes";
import { reportableFields } from "./reportsTypes";

function parseNum(s: string | undefined): number | null {
  if (s === undefined) return null;
  const n = parseFloat(String(s).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function matchesDynamic(f: DynamicFilter, raw: string | undefined): boolean {
  const v = raw ?? "";
  switch (f.op) {
    case "eq":
      return v === f.value;
    case "neq":
      return v !== f.value;
    case "contains":
      return v.toLowerCase().includes(f.value.toLowerCase());
    case "gte": {
      const n = parseNum(v);
      const t = parseNum(f.value);
      return n !== null && t !== null && n >= t;
    }
    case "lte": {
      const n = parseNum(v);
      const t = parseNum(f.value);
      return n !== null && t !== null && n <= t;
    }
    case "empty":
      return v.trim() === "";
    case "notEmpty":
      return v.trim() !== "";
    default:
      return true;
  }
}

export function recordPassesDynamicFilters(
  rec: FormRecord,
  filters: DynamicFilter[],
  template: FormTemplate | undefined,
): boolean {
  if (filters.length === 0) return true;
  const ids = new Set(template?.fields.map((x) => x.id) ?? []);
  for (const fl of filters) {
    if (!ids.has(fl.fieldId)) continue;
    if (!matchesDynamic(fl, rec.values[fl.fieldId])) return false;
  }
  return true;
}

export function recordMatchesSearch(
  rec: FormRecord,
  q: string,
  templateName: string,
): boolean {
  if (!q.trim()) return true;
  const s = q.trim().toLowerCase();
  if (rec.id.toLowerCase().includes(s)) return true;
  if (templateName.toLowerCase().includes(s)) return true;
  if (rec.createdByName.toLowerCase().includes(s)) return true;
  if (rec.createdBy.toLowerCase().includes(s)) return true;
  for (const val of Object.values(rec.values)) {
    if (String(val).toLowerCase().includes(s)) return true;
  }
  return false;
}

export function applyBaseFilters(
  records: FormRecord[],
  base: BaseFilter,
  templates: FormTemplate[],
): FormRecord[] {
  const publishedIds = new Set(
    templates.filter((t) => t.lifecycleStatus === "published").map((t) => t.id),
  );

  return records.filter((r) => {
    if (!publishedIds.has(r.templateId)) return false;
    if (base.templateId && r.templateId !== base.templateId) return false;
    if (base.status !== "all" && r.status !== base.status) return false;
    if (base.creatorContains.trim()) {
      const c = base.creatorContains.toLowerCase();
      if (
        !r.createdByName.toLowerCase().includes(c) &&
        !r.createdBy.toLowerCase().includes(c)
      ) {
        return false;
      }
    }
    if (base.dateFrom) {
      const d = r.createdAt.slice(0, 10);
      if (d < base.dateFrom) return false;
    }
    if (base.dateTo) {
      const d = r.createdAt.slice(0, 10);
      if (d > base.dateTo) return false;
    }
    return true;
  });
}

export type AggregateRow = {
  key: string;
  label: string;
  count: number;
  sum?: number;
  avg?: number;
};

export function aggregateRecords(
  records: FormRecord[],
  groupByFieldId: string,
  metric: ReportMetric,
  _template: FormTemplate | undefined,
  fieldLabel: (id: string) => string,
): AggregateRow[] {
  const map = new Map<string, { count: number; sum: number; values: number[] }>();

  for (const r of records) {
    const key = r.values[groupByFieldId] ?? "—";
    if (!map.has(key)) map.set(key, { count: 0, sum: 0, values: [] });
    const row = map.get(key)!;
    row.count += 1;
    if (metric.kind === "sum" || metric.kind === "avg") {
      const raw = r.values[metric.fieldId];
      const n = parseNum(raw);
      if (n !== null) {
        row.sum += n;
        row.values.push(n);
      }
    }
  }

  const out: AggregateRow[] = [];
  for (const [key, agg] of map) {
    const label = key === "" ? "—" : key;
    const base: AggregateRow = {
      key,
      label: groupByFieldId ? `${fieldLabel(groupByFieldId)}: ${label}` : label,
      count: agg.count,
    };
    if (metric.kind === "sum") {
      base.sum = agg.sum;
    }
    if (metric.kind === "avg" && agg.values.length > 0) {
      base.avg = agg.sum / agg.values.length;
    }
    out.push(base);
  }
  out.sort((a, b) => b.count - a.count);
  return out;
}

export function opsForFieldType(type: FieldDef["type"]): DynamicFilterOp[] {
  switch (type) {
    case "number":
      return ["eq", "neq", "gte", "lte", "empty", "notEmpty"];
    case "date":
      return ["eq", "gte", "lte", "empty", "notEmpty"];
    case "select":
      return ["eq", "neq", "empty", "notEmpty"];
    default:
      return ["eq", "contains", "neq", "empty", "notEmpty"];
  }
}

export { reportableFields };

export const FILTER_OP_LABELS: Record<DynamicFilterOp, string> = {
  eq: "Igual a",
  contains: "Contiene",
  neq: "Distinto de",
  gte: "Mayor o igual",
  lte: "Menor o igual",
  empty: "Vacío",
  notEmpty: "Con valor",
};
