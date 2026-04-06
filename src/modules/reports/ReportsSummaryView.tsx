import type { AggregateRow } from "./reportEngine";

export function ReportsSummaryView({
  rows,
  aggregate,
  metricLabel,
}: {
  rows: number;
  aggregate: AggregateRow[];
  metricLabel: string;
}) {
  if (rows === 0) {
    return (
      <div className="card-erp border-dashed p-8 text-center text-sm text-slate-600">
        Sin registros con los filtros actuales. Ajuste filtros o cree datos desde «Nuevo registro».
      </div>
    );
  }

  if (aggregate.length === 0) {
    return (
      <div className="card-erp border-dashed border-primary/30 bg-primary/5 p-8 text-center text-sm text-slate-700">
        Hay <strong>{rows}</strong> registros filtrados, pero falta definir la agrupación. Abra{" "}
        <strong>Crear reporte personalizado</strong>, elija «Agrupar por» y pulse «Aplicar y ver resumen».
      </div>
    );
  }

  const maxBar = aggregate.length === 0 ? 1 : Math.max(...aggregate.map((a) => a.count), 1);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card-erp p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Tabla resumen</h3>
        <p className="mt-1 text-xs text-slate-500">
          {rows} registros · {metricLabel}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-semibold uppercase text-slate-500">
                <th className="py-2 pr-2">Grupo</th>
                <th className="py-2 pr-2 text-right">Cantidad</th>
                <th className="py-2 text-right">Métrica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {aggregate.map((a) => (
                <tr key={a.key}>
                  <td className="max-w-[200px] truncate py-2 pr-2 font-medium text-slate-800">{a.label}</td>
                  <td className="py-2 pr-2 text-right tabular-nums text-slate-700">{a.count}</td>
                  <td className="py-2 text-right tabular-nums text-slate-900">
                    {a.sum !== undefined ? a.sum.toFixed(2) : a.avg !== undefined ? a.avg.toFixed(2) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card-erp p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Vista rápida (barras)</h3>
        <p className="mt-1 text-xs text-slate-500">Altura proporcional a número de registros por grupo.</p>
        <ul className="mt-6 space-y-3">
          {aggregate.slice(0, 12).map((a) => (
            <li key={a.key}>
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span className="max-w-[70%] truncate">{a.label}</span>
                <span className="tabular-nums font-semibold text-slate-800">{a.count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-blue-500 transition-all"
                  style={{ width: `${Math.max(8, (a.count / maxBar) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
        {aggregate.length > 12 ? (
          <p className="mt-4 text-xs text-slate-500">Mostrando 12 de {aggregate.length} grupos.</p>
        ) : null}
      </div>
    </div>
  );
}
