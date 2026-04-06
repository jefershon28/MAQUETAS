import { useMemo, useState } from "react";
import type { FormTemplate } from "@/types/domain";
import type { ReportMetric, SavedReportDefinition } from "./reportsTypes";
import { defaultVisibleFieldIds, reportableFields } from "./reportsTypes";
import { loadSavedReports, saveSavedReports } from "./reportsPersistence";

export function ReportBuilderModal({
  open,
  onClose,
  template,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  template: FormTemplate | null;
  onApply: (groupByFieldId: string, metric: ReportMetric) => void;
}) {
  const rf = useMemo(() => (template ? reportableFields(template) : []), [template]);
  const [groupBy, setGroupBy] = useState("");
  const [metricKind, setMetricKind] = useState<ReportMetric["kind"]>("count");
  const [metricField, setMetricField] = useState("");
  const [saveName, setSaveName] = useState("");
  const [saved, setSaved] = useState<SavedReportDefinition[]>(() => loadSavedReports());

  if (!open) return null;

  const numericFields = rf.filter((f) => f.type === "number");

  const apply = () => {
    if (!template || !groupBy) return;
    let metric: ReportMetric = { kind: "count" };
    if (metricKind === "sum" && metricField) metric = { kind: "sum", fieldId: metricField };
    if (metricKind === "avg" && metricField) metric = { kind: "avg", fieldId: metricField };
    onApply(groupBy, metric);
    onClose();
  };

  const saveDefinition = () => {
    if (!template || !groupBy || !saveName.trim()) return;
    let metric: ReportMetric = { kind: "count" };
    if (metricKind === "sum" && metricField) metric = { kind: "sum", fieldId: metricField };
    if (metricKind === "avg" && metricField) metric = { kind: "avg", fieldId: metricField };
    const def: SavedReportDefinition = {
      id: `rep_${Date.now().toString(36)}`,
      name: saveName.trim(),
      createdAt: new Date().toISOString(),
      templateId: template.id,
      dynamicFilters: [],
      groupByFieldId: groupBy,
      metric,
      visibleFieldIds: defaultVisibleFieldIds(template),
    };
    const next = [def, ...saved].slice(0, 20);
    saveSavedReports(next);
    setSaved(next);
    setSaveName("");
  };

  const loadDef = (d: SavedReportDefinition) => {
    if (!template || d.templateId !== template.id) return;
    setGroupBy(d.groupByFieldId);
    setMetricKind(d.metric.kind);
    if (d.metric.kind === "sum" || d.metric.kind === "avg") setMetricField(d.metric.fieldId);
    else setMetricField(numericFields[0]?.id ?? "");
  };

  return (
    <div
      className="fixed inset-0 z-[56] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="card-erp max-h-[90vh] w-full max-w-lg overflow-hidden shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-line px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Constructor de reportes</h3>
          <p className="mt-1 text-xs text-slate-600">
            Defina agrupación y métrica sobre el conjunto filtrado actual. El resultado se muestra en la vista
            «Resumen».
          </p>
        </div>
        <div className="max-h-[calc(90vh-8rem)] overflow-y-auto p-5 space-y-5">
          {!template ? (
            <p className="text-sm text-amber-800">Seleccione un formulario en la barra principal primero.</p>
          ) : (
            <>
              <label className="block text-sm font-medium text-slate-700">
                Agrupar por
                <select
                  className="input-erp mt-1 w-full py-2 text-sm"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value)}
                >
                  <option value="">— Elija variable —</option>
                  {rf.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label} ({f.id})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Métrica
                <select
                  className="input-erp mt-1 w-full py-2 text-sm"
                  value={metricKind}
                  onChange={(e) => setMetricKind(e.target.value as ReportMetric["kind"])}
                >
                  <option value="count">COUNT — número de registros</option>
                  <option value="sum" disabled={numericFields.length === 0}>
                    SUM — sumar campo numérico
                  </option>
                  <option value="avg" disabled={numericFields.length === 0}>
                    AVG — promedio de campo numérico
                  </option>
                </select>
              </label>
              {(metricKind === "sum" || metricKind === "avg") && numericFields.length > 0 ? (
                <label className="block text-sm font-medium text-slate-700">
                  Campo numérico
                  <select
                    className="input-erp mt-1 w-full py-2 text-sm"
                    value={metricField}
                    onChange={(e) => setMetricField(e.target.value)}
                  >
                    {numericFields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <div className="rounded-xl border border-line bg-canvas/40 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Guardar definición</p>
                <div className="mt-2 flex gap-2">
                  <input
                    className="input-erp flex-1 py-2 text-sm"
                    placeholder="Nombre del informe"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                  />
                  <button type="button" className="btn-secondary shrink-0 py-2 text-sm" onClick={saveDefinition}>
                    Guardar
                  </button>
                </div>
                {saved.filter((s) => s.templateId === template.id).length > 0 ? (
                  <ul className="mt-3 max-h-28 space-y-1 overflow-auto text-xs">
                    {saved
                      .filter((s) => s.templateId === template.id)
                      .map((s) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            className="w-full rounded-lg px-2 py-1.5 text-left text-primary hover:bg-primary/10"
                            onClick={() => loadDef(s)}
                          >
                            {s.name}
                          </button>
                        </li>
                      ))}
                  </ul>
                ) : null}
              </div>
            </>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">
          <button type="button" className="btn-secondary py-2 text-sm" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary py-2 text-sm font-semibold disabled:opacity-50"
            disabled={!template || !groupBy}
            onClick={apply}
          >
            Aplicar y ver resumen
          </button>
        </div>
      </div>
    </div>
  );
}
