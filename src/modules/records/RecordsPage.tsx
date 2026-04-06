import { useMemo, useState } from "react";
import { WORKFLOW_LABELS } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";

export function RecordsPage() {
  const { bundle, user } = useAppState();
  if (!can(user.role, "view_records")) return null;
  const global = can(user.role, "view_records_global");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [userFilter, setUserFilter] = useState("");

  const rows = useMemo(() => {
    let r = bundle.records;
    if (!global) r = r.filter((x) => x.createdBy === user.id);
    if (userFilter.trim()) r = r.filter((x) => x.createdBy === userFilter || x.createdByName.includes(userFilter));
    if (from) r = r.filter((x) => x.createdAt >= `${from}T00:00:00.000Z`);
    if (to) r = r.filter((x) => x.createdAt <= `${to}T23:59:59.999Z`);
    return [...r].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [bundle.records, from, to, userFilter, global, user.id]);

  return (
    <div className="space-y-6">
      <div className="card-erp flex flex-wrap gap-4 p-4 text-sm">
        <label className="font-medium text-slate-700">
          <span className="mb-1 block text-xs text-slate-500">Desde</span>
          <input type="date" className="input-erp py-2" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="font-medium text-slate-700">
          <span className="mb-1 block text-xs text-slate-500">Hasta</span>
          <input type="date" className="input-erp py-2" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        {global && (
          <label className="font-medium text-slate-700">
            <span className="mb-1 block text-xs text-slate-500">Usuario (id o nombre)</span>
            <input
              className="input-erp max-w-xs py-2"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
            />
          </label>
        )}
      </div>

      <div className="card-erp overflow-hidden">
        <table className="min-w-full text-left text-xs">
          <thead className="border-b border-line bg-canvas text-slate-700">
            <tr>
              <th className="px-2 py-2">ID</th>
              <th className="px-2 py-2">Plantilla</th>
              <th className="px-2 py-2">Estado</th>
              <th className="px-2 py-2">Creador</th>
              <th className="px-2 py-2">Creado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-line">
                <td className="px-2 py-1 font-mono">{r.id}</td>
                <td className="px-2 py-1">{bundle.templates.find((t) => t.id === r.templateId)?.name ?? r.templateId}</td>
                <td className="px-2 py-1">{WORKFLOW_LABELS[r.status]}</td>
                <td className="px-2 py-1">{r.createdByName}</td>
                <td className="px-2 py-1">{new Date(r.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        Exportación: preparado — datos en `localStorage` (`erp_formularios_v5`) o copiar tabla.
      </p>
    </div>
  );
}
