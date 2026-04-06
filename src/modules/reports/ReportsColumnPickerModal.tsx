import type { FormTemplate } from "@/types/domain";
import { reportableFields } from "./reportsTypes";

export type BaseColumnKey = "id" | "form" | "date" | "user";

export function ReportsColumnPickerModal({
  open,
  onClose,
  template,
  visibleBase,
  onVisibleBase,
  visibleFieldIds,
  onVisibleFieldIds,
}: {
  open: boolean;
  onClose: () => void;
  template: FormTemplate | null;
  visibleBase: Record<BaseColumnKey, boolean>;
  onVisibleBase: (v: Record<BaseColumnKey, boolean>) => void;
  visibleFieldIds: string[];
  onVisibleFieldIds: (ids: string[]) => void;
}) {
  if (!open) return null;

  const rf = template ? reportableFields(template) : [];

  const toggleField = (id: string) => {
    if (visibleFieldIds.includes(id)) {
      onVisibleFieldIds(visibleFieldIds.filter((x) => x !== id));
    } else {
      onVisibleFieldIds([...visibleFieldIds, id]);
    }
  };

  const labels: Record<BaseColumnKey, string> = {
    id: "ID registro",
    form: "Formulario",
    date: "Fecha creación",
    user: "Usuario",
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="card-erp max-h-[85vh] w-full max-w-md overflow-hidden shadow-card" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-line px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Columnas visibles</h3>
          <p className="mt-1 text-xs text-slate-600">
            Optimice la tabla para muchos campos: oculte lo que no necesite en este momento.
          </p>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Columnas base</p>
          <ul className="mt-2 space-y-2">
            {(Object.keys(labels) as BaseColumnKey[]).map((k) => (
              <li key={k}>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                    checked={visibleBase[k]}
                    onChange={(e) => onVisibleBase({ ...visibleBase, [k]: e.target.checked })}
                  />
                  {labels[k]}
                </label>
              </li>
            ))}
          </ul>
          {template ? (
            <>
              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-500">
                Campos del formulario · {template.name}
              </p>
              <ul className="mt-2 space-y-2">
                {rf.map((f) => (
                  <li key={f.id}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-primary focus:ring-primary"
                        checked={visibleFieldIds.includes(f.id)}
                        onChange={() => toggleField(f.id)}
                      />
                      <span className="min-w-0 truncate">{f.label}</span>
                      <code className="ml-auto shrink-0 text-[10px] text-slate-400">{f.id}</code>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Seleccione un formulario en la barra superior para columnas dinámicas.</p>
          )}
        </div>
        <div className="flex justify-end border-t border-line px-5 py-3">
          <button type="button" className="btn-primary py-2 text-sm" onClick={onClose}>
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
