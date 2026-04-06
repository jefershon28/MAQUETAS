import type { FormTemplate } from "@/types/domain";
import { WORKFLOW_LABELS } from "@/types/domain";
import type { BaseFilter, DynamicFilter } from "./reportsTypes";
import { FILTER_OP_LABELS, opsForFieldType } from "./reportEngine";
import { fieldDefById, reportableFields } from "./reportsTypes";

export function ReportsFiltersDrawer({
  open,
  onClose,
  publishedTemplates,
  selectedTemplateId,
  base,
  onBase,
  dynamicFilters,
  onDynamicFilters,
}: {
  open: boolean;
  onClose: () => void;
  publishedTemplates: FormTemplate[];
  selectedTemplateId: string;
  base: BaseFilter;
  onBase: (b: BaseFilter) => void;
  dynamicFilters: DynamicFilter[];
  onDynamicFilters: (f: DynamicFilter[]) => void;
}) {
  const tpl =
    selectedTemplateId && publishedTemplates.find((t) => t.id === selectedTemplateId)
      ? publishedTemplates.find((t) => t.id === selectedTemplateId)!
      : null;
  const scopeName = tpl?.name ?? "Todos los formularios publicados";
  const rf = tpl ? reportableFields(tpl) : [];

  const addRow = () => {
    const first = rf[0];
    if (!first) return;
    onDynamicFilters([
      ...dynamicFilters,
      { fieldId: first.id, op: "contains", value: "" },
    ]);
  };

  const updateRow = (i: number, patch: Partial<DynamicFilter>) => {
    const next = dynamicFilters.map((x, j) => (j === i ? { ...x, ...patch } : x));
    onDynamicFilters(next);
  };

  const removeRow = (i: number) => {
    onDynamicFilters(dynamicFilters.filter((_, j) => j !== i));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]" role="presentation">
      <button
        type="button"
        className="h-full flex-1 cursor-default border-0 bg-transparent"
        aria-label="Cerrar filtros"
        onClick={onClose}
      />
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filters-drawer-title"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 id="filters-drawer-title" className="text-lg font-semibold text-slate-900">
            Filtros
          </h2>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Ámbito</h3>
            <p className="mt-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-slate-700">
              Formulario activo: <strong>{scopeName}</strong>. Cambie el selector en la barra principal de la página de
              reportes.
            </p>
            <label className="mt-3 block text-sm text-slate-700">
              Estado del registro
              <select
                className="input-erp mt-1 w-full py-2 text-sm"
                value={base.status}
                onChange={(e) =>
                  onBase({
                    ...base,
                    status: e.target.value as BaseFilter["status"],
                  })
                }
              >
                <option value="all">Todos</option>
                {(Object.keys(WORKFLOW_LABELS) as Array<keyof typeof WORKFLOW_LABELS>).map((k) => (
                  <option key={k} value={k}>
                    {WORKFLOW_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3 block text-sm text-slate-700">
              Creador contiene
              <input
                className="input-erp mt-1 w-full py-2 text-sm"
                value={base.creatorContains}
                onChange={(e) => onBase({ ...base, creatorContains: e.target.value })}
                placeholder="Nombre o id"
              />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="block text-sm text-slate-700">
                Desde
                <input
                  type="date"
                  className="input-erp mt-1 w-full py-2 text-sm"
                  value={base.dateFrom}
                  onChange={(e) => onBase({ ...base, dateFrom: e.target.value })}
                />
              </label>
              <label className="block text-sm text-slate-700">
                Hasta
                <input
                  type="date"
                  className="input-erp mt-1 w-full py-2 text-sm"
                  value={base.dateTo}
                  onChange={(e) => onBase({ ...base, dateTo: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Filtros por variables
              </h3>
              <button
                type="button"
                className="text-xs font-semibold text-primary hover:underline disabled:opacity-40"
                disabled={!tpl}
                onClick={addRow}
              >
                + Añadir
              </button>
            </div>
            {!tpl ? (
              <p className="mt-2 text-xs text-slate-500">
                Elija un formulario concreto en «Ámbito» o en el selector principal para habilitar filtros dinámicos.
              </p>
            ) : dynamicFilters.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">Sin filtros dinámicos. Use «Añadir» o el panel de variables.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {dynamicFilters.map((row, i) => {
                  const def = fieldDefById(tpl).get(row.fieldId) ?? rf[0]!;
                  const ops = opsForFieldType(def.type);
                  return (
                    <li key={i} className="rounded-xl border border-line bg-canvas/40 p-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="text-xs text-accent hover:underline"
                          onClick={() => removeRow(i)}
                        >
                          Quitar
                        </button>
                      </div>
                      <label className="mt-1 block text-xs text-slate-600">
                        Campo
                        <select
                          className="input-erp mt-1 w-full py-1.5 text-sm"
                          value={row.fieldId}
                          onChange={(e) => {
                            const fd = fieldDefById(tpl).get(e.target.value);
                            const newOps = fd ? opsForFieldType(fd.type) : ops;
                            updateRow(i, {
                              fieldId: e.target.value,
                              op: newOps.includes(row.op) ? row.op : newOps[0]!,
                            });
                          }}
                        >
                          {rf.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="mt-2 block text-xs text-slate-600">
                        Operador
                        <select
                          className="input-erp mt-1 w-full py-1.5 text-sm"
                          value={row.op}
                          onChange={(e) =>
                            updateRow(i, { op: e.target.value as DynamicFilter["op"] })
                          }
                        >
                          {ops.map((op) => (
                            <option key={op} value={op}>
                              {FILTER_OP_LABELS[op]}
                            </option>
                          ))}
                        </select>
                      </label>
                      {row.op !== "empty" && row.op !== "notEmpty" ? (
                        <label className="mt-2 block text-xs text-slate-600">
                          Valor
                          {def.type === "select" && def.options ? (
                            <select
                              className="input-erp mt-1 w-full py-1.5 text-sm"
                              value={row.value}
                              onChange={(e) => updateRow(i, { value: e.target.value })}
                            >
                              <option value="">—</option>
                              {def.options.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              className="input-erp mt-1 w-full py-1.5 text-sm"
                              value={row.value}
                              onChange={(e) => updateRow(i, { value: e.target.value })}
                            />
                          )}
                        </label>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
        <div className="border-t border-line p-4">
          <button type="button" className="btn-primary w-full py-2.5 text-sm font-semibold" onClick={onClose}>
            Aplicar y ver resultados
          </button>
        </div>
      </div>
    </div>
  );
}
