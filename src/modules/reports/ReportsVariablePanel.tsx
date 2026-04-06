import type { FormTemplate } from "@/types/domain";
import { reportableFields } from "./reportsTypes";

export function ReportsVariablePanel({
  template,
  onPickField,
}: {
  template: FormTemplate | null;
  onPickField: (fieldId: string) => void;
}) {
  if (!template) {
    return (
      <div className="card-erp border-dashed border-slate-300 bg-slate-50/80 p-4 text-sm text-slate-600">
        <p className="font-medium text-slate-800">Variables disponibles</p>
        <p className="mt-2 text-xs leading-relaxed">
          Seleccione un <strong>formulario</strong> arriba para listar campos dinámicos. Podrá usarlos en filtros,
          columnas y en el constructor de reportes (agrupación / métricas).
        </p>
      </div>
    );
  }

  const fields = reportableFields(template);

  return (
    <div className="card-erp p-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Variables del formulario</h2>
      <p className="mt-1 text-[11px] text-slate-500">{template.name}</p>
      <ul className="mt-3 max-h-64 space-y-1 overflow-auto text-sm">
        {fields.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg border border-transparent px-2 py-1.5 text-left text-slate-800 hover:border-primary/20 hover:bg-primary/5"
              onClick={() => onPickField(f.id)}
            >
              <span className="min-w-0 truncate font-medium">{f.label}</span>
              <code className="ml-2 shrink-0 rounded bg-slate-100 px-1 text-[10px] text-slate-600">{f.id}</code>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[10px] text-slate-500">
        Clic: sugiere añadir filtro rápido (desde el panel de filtros puede afinar operador y valor).
      </p>
    </div>
  );
}
