import { useEffect, useState } from "react";
import type { FormRecord, FormTemplate } from "@/types/domain";
import type { BaseColumnKey } from "./ReportsColumnPickerModal";
import { fieldDefById } from "./reportsTypes";

const PAGE = 30;

export function ReportsDataTable({
  rows,
  template,
  templateName,
  visibleBase,
  visibleFieldIds,
  loading,
}: {
  rows: FormRecord[];
  template: FormTemplate | null;
  templateName: (templateId: string) => string;
  visibleBase: Record<BaseColumnKey, boolean>;
  visibleFieldIds: string[];
  loading: boolean;
}) {
  const [page, setPage] = useState(0);
  useEffect(() => {
    setPage(0);
  }, [rows.length, visibleFieldIds.join(","), template?.id]);

  const defMap = template ? fieldDefById(template) : null;
  const slice = rows.slice(page * PAGE, (page + 1) * PAGE);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));

  if (loading) {
    return (
      <div className="card-erp flex min-h-[240px] items-center justify-center p-8">
        <div className="text-center text-sm text-slate-600">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Cargando conjunto de datos…
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="card-erp border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-500">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6"
            />
          </svg>
        </div>
        <p className="font-semibold text-slate-800">Sin registros para los filtros actuales</p>
        <p className="mt-2 text-sm text-slate-600">
          Ajuste filtros, cree un <strong>Nuevo registro</strong> desde Ejecución o desde el asistente de esta pantalla.
        </p>
      </div>
    );
  }

  const dynCols = visibleFieldIds.filter((id) => defMap?.has(id));

  return (
    <div className="card-erp overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-canvas/80 text-xs font-bold uppercase tracking-wide text-slate-500">
              {visibleBase.id ? <th className="whitespace-nowrap px-3 py-3">ID</th> : null}
              {visibleBase.form ? <th className="whitespace-nowrap px-3 py-3">Formulario</th> : null}
              {visibleBase.date ? <th className="whitespace-nowrap px-3 py-3">Fecha</th> : null}
              {visibleBase.user ? <th className="whitespace-nowrap px-3 py-3">Usuario</th> : null}
              {dynCols.map((fid) => (
                <th key={fid} className="whitespace-nowrap px-3 py-3">
                  {defMap?.get(fid)?.label ?? fid}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {slice.map((r) => (
              <tr key={r.id} className="hover:bg-primary/[0.03]">
                {visibleBase.id ? (
                  <td className="max-w-[140px] truncate px-3 py-2 font-mono text-xs text-slate-600">{r.id}</td>
                ) : null}
                {visibleBase.form ? (
                  <td className="whitespace-nowrap px-3 py-2 text-slate-800">{templateName(r.templateId)}</td>
                ) : null}
                {visibleBase.date ? (
                  <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {new Date(r.createdAt).toLocaleString("es", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                ) : null}
                {visibleBase.user ? (
                  <td className="max-w-[160px] truncate px-3 py-2 text-slate-700">{r.createdByName}</td>
                ) : null}
                {dynCols.map((fid) => (
                  <td key={fid} className="max-w-[200px] truncate px-3 py-2 text-slate-800">
                    {r.values[fid] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > PAGE ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-slate-600">
          <span>
            {page * PAGE + 1}–{Math.min((page + 1) * PAGE, rows.length)} de {rows.length}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              className="rounded-lg border border-line px-2 py-1 disabled:opacity-40"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Anterior
            </button>
            <button
              type="button"
              className="rounded-lg border border-line px-2 py-1 disabled:opacity-40"
              disabled={page >= pages - 1}
              onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            >
              Siguiente
            </button>
          </div>
        </div>
      ) : (
        <div className="border-t border-line px-3 py-2 text-xs text-slate-500">{rows.length} filas</div>
      )}
    </div>
  );
}
