import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";
import type { FormTemplate } from "@/types/domain";
import {
  aggregateRecords,
  applyBaseFilters,
  recordMatchesSearch,
  recordPassesDynamicFilters,
} from "./reportEngine";
import type { BaseFilter, DynamicFilter, ReportMetric } from "./reportsTypes";
import { defaultVisibleFieldIds } from "./reportsTypes";
import { ReportsHeader } from "./ReportsHeader";
import { ReportsVariablePanel } from "./ReportsVariablePanel";
import { ReportsFiltersDrawer } from "./ReportsFiltersDrawer";
import { ReportsDataTable } from "./ReportsDataTable";
import { ReportsColumnPickerModal, type BaseColumnKey } from "./ReportsColumnPickerModal";
import { ReportsSummaryView } from "./ReportsSummaryView";
import { ReportBuilderModal } from "./ReportBuilderModal";
import { NewReportWizardModal } from "./NewReportWizardModal";

export function ReportsPage() {
  const { bundle, user } = useAppState();
  if (!can(user.role, "view_reports")) return null;

  const publishedTemplates = useMemo(
    () => bundle.templates.filter((t) => t.lifecycleStatus === "published"),
    [bundle.templates],
  );

  const tplById = useMemo(() => new Map(bundle.templates.map((t) => [t.id, t])), [bundle.templates]);

  const [selectedTemplateId, setSelectedTemplateId] = useState(() => publishedTemplates[0]?.id ?? "");
  useEffect(() => {
    if (
      selectedTemplateId &&
      !publishedTemplates.some((t) => t.id === selectedTemplateId)
    ) {
      setSelectedTemplateId(publishedTemplates[0]?.id ?? "");
    }
  }, [publishedTemplates, selectedTemplateId]);

  const selectedTemplate =
    selectedTemplateId && tplById.get(selectedTemplateId)
      ? (tplById.get(selectedTemplateId) as FormTemplate)
      : null;

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [loading, setLoading] = useState(false);

  const [base, setBase] = useState<BaseFilter>({
    templateId: "",
    creatorContains: "",
    dateFrom: "",
    dateTo: "",
    status: "all",
  });

  useEffect(() => {
    setBase((b) => ({ ...b, templateId: selectedTemplateId }));
  }, [selectedTemplateId]);

  const [dynamicFilters, setDynamicFilters] = useState<DynamicFilter[]>([]);
  useEffect(() => {
    setDynamicFilters([]);
  }, [selectedTemplateId]);

  const [visibleFieldIds, setVisibleFieldIds] = useState<string[]>([]);
  useEffect(() => {
    if (selectedTemplate) setVisibleFieldIds(defaultVisibleFieldIds(selectedTemplate));
    else setVisibleFieldIds([]);
  }, [selectedTemplate?.id]);

  const [visibleBase, setVisibleBase] = useState<Record<BaseColumnKey, boolean>>({
    id: true,
    form: true,
    date: true,
    user: true,
  });

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "summary">("table");
  const [summaryGroupBy, setSummaryGroupBy] = useState("");
  const [summaryMetric, setSummaryMetric] = useState<ReportMetric>({ kind: "count" });

  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 160);
    return () => window.clearTimeout(t);
  }, [deferredSearch, base, dynamicFilters, bundle.records]);

  const filteredRows = useMemo(() => {
    let rows = applyBaseFilters(bundle.records, base, bundle.templates);
    rows = rows.filter((r) => {
      const tpl = tplById.get(r.templateId);
      const name = tpl?.name ?? r.templateId;
      if (!recordMatchesSearch(r, deferredSearch, name)) return false;
      if (selectedTemplate && dynamicFilters.length > 0) {
        if (!recordPassesDynamicFilters(r, dynamicFilters, selectedTemplate)) return false;
      }
      return true;
    });
    return rows;
  }, [bundle.records, bundle.templates, base, deferredSearch, dynamicFilters, selectedTemplate, tplById]);

  const aggregate = useMemo(() => {
    if (!selectedTemplate || !summaryGroupBy) return [];
    const label = (id: string) => selectedTemplate.fields.find((f) => f.id === id)?.label ?? id;
    return aggregateRecords(filteredRows, summaryGroupBy, summaryMetric, selectedTemplate, label);
  }, [filteredRows, selectedTemplate, summaryGroupBy, summaryMetric]);

  const metricLabel = useMemo(() => {
    if (summaryMetric.kind === "count") return "COUNT registros";
    const lf =
      selectedTemplate?.fields.find((f) => f.id === summaryMetric.fieldId)?.label ?? summaryMetric.fieldId;
    if (summaryMetric.kind === "sum") return `SUM · ${lf}`;
    return `AVG · ${lf}`;
  }, [summaryMetric, selectedTemplate]);

  const activeFilterCount =
    dynamicFilters.length +
    (base.creatorContains.trim() ? 1 : 0) +
    (base.dateFrom ? 1 : 0) +
    (base.dateTo ? 1 : 0) +
    (base.status !== "all" ? 1 : 0);

  const templateName = (id: string) => tplById.get(id)?.name ?? id;

  const onPickVariable = (fieldId: string) => {
    setFiltersOpen(true);
    if (!selectedTemplate) return;
    setDynamicFilters((prev) => [
      ...prev,
      { fieldId, op: "contains", value: "" },
    ]);
  };

  const onApplyBuilder = (groupBy: string, metric: ReportMetric) => {
    setSummaryGroupBy(groupBy);
    setSummaryMetric(metric);
    setViewMode("summary");
  };

  return (
    <div className="space-y-6">
      <ReportsHeader
        search={search}
        onSearch={setSearch}
        onOpenFilters={() => setFiltersOpen(true)}
        filterCount={activeFilterCount}
        onNewReport={() => setWizardOpen(true)}
        onOpenBuilder={() => setBuilderOpen(true)}
        onOpenColumns={() => setColumnsOpen(true)}
      />

      {publishedTemplates.length === 0 ? (
        <div className="rounded-xl border border-amber-400/60 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm">
          <p className="font-semibold">No hay formularios publicados en los datos cargados</p>
          <p className="mt-1 leading-relaxed text-amber-900/95">
            Este módulo solo lista registros de plantillas en estado <strong>Publicado</strong>. Si su almacenamiento local
            quedó vacío o corrupto, la tabla se verá siempre vacía. Pruebe: publicar un diseño en{" "}
            <strong>Aprobaciones</strong>, o borrar en el navegador las claves de <code className="rounded bg-white/90 px-1 font-mono text-xs">localStorage</code> que empiecen por{" "}
            <code className="rounded bg-white/90 px-1 font-mono text-xs">erp_formularios</code> y recargar la página para
            volver al dataset demo.
          </p>
        </div>
      ) : null}

      {!selectedTemplate ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          Tiene <strong>Todos (publicados)</strong>: verá mezcla de formularios y columnas solo base. Para{" "}
          <strong>variables</strong>, filtros por campo, <strong>Resumen</strong> y el constructor, elija un formulario
          concreto en el selector.
        </p>
      ) : null}

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm">
        <label className="text-sm font-medium text-slate-700">
          <span className="mb-1 block text-xs uppercase tracking-wide text-slate-500">Formulario (contexto)</span>
          <select
            className="input-erp min-w-[220px] py-2 text-sm"
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
          >
            <option value="">Todos (publicados)</option>
            {publishedTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex rounded-lg border border-line bg-canvas/50 p-0.5">
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-xs font-bold uppercase tracking-wide ${
              viewMode === "table" ? "bg-white text-primary shadow-sm" : "text-slate-600"
            }`}
            onClick={() => setViewMode("table")}
          >
            Tabla
          </button>
          <button
            type="button"
            className={`rounded-md px-4 py-2 text-xs font-bold uppercase tracking-wide ${
              viewMode === "summary" ? "bg-white text-primary shadow-sm" : "text-slate-600"
            }`}
            onClick={() => setViewMode("summary")}
            disabled={!selectedTemplate}
            title={!selectedTemplate ? "Elija formulario" : undefined}
          >
            Resumen
          </button>
        </div>
        {viewMode === "summary" && (!summaryGroupBy || aggregate.length === 0) && selectedTemplate ? (
          <p className="text-xs text-amber-800">
            Use <strong>Crear reporte personalizado</strong> para definir agrupación y métrica.
          </p>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(200px,260px)_1fr]">
        <ReportsVariablePanel template={selectedTemplate} onPickField={onPickVariable} />
        <div className="min-w-0 space-y-4">
          {viewMode === "table" ? (
            <ReportsDataTable
              rows={filteredRows}
              template={selectedTemplate}
              templateName={templateName}
              visibleBase={visibleBase}
              visibleFieldIds={visibleFieldIds}
              loading={loading}
            />
          ) : (
            <ReportsSummaryView rows={filteredRows.length} aggregate={aggregate} metricLabel={metricLabel} />
          )}
        </div>
      </div>

      <ReportsFiltersDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        publishedTemplates={publishedTemplates}
        selectedTemplateId={selectedTemplateId}
        base={base}
        onBase={setBase}
        dynamicFilters={dynamicFilters}
        onDynamicFilters={setDynamicFilters}
      />

      <ReportsColumnPickerModal
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        template={selectedTemplate}
        visibleBase={visibleBase}
        onVisibleBase={setVisibleBase}
        visibleFieldIds={visibleFieldIds}
        onVisibleFieldIds={setVisibleFieldIds}
      />

      <ReportBuilderModal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        template={selectedTemplate}
        onApply={onApplyBuilder}
      />

      <NewReportWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        publishedTemplates={publishedTemplates}
      />
    </div>
  );
}
