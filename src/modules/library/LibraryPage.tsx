import { useEffect, useMemo, useState } from "react";
import type { FormTemplate } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";
import { RecordFormFields } from "@/components/RecordFormFields";

function emptyValuesFromTemplate(tpl: FormTemplate): Record<string, string> {
  const v: Record<string, string> = {};
  for (const f of tpl.fields) {
    v[f.id] = f.defaultValue ?? "";
  }
  return v;
}

export function LibraryPage() {
  const { bundle, user } = useAppState();
  const allowed = can(user.role, "view_library");
  const global = can(user.role, "view_records_global");

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const published = useMemo(() => {
    let t = bundle.templates.filter((x) => x.lifecycleStatus === "published");
    if (!global) t = t.filter((x) => x.authorId === user.id);
    const q = query.trim().toLowerCase();
    if (q) {
      t = t.filter(
        (x) =>
          x.id.toLowerCase().includes(q) ||
          x.name.toLowerCase().includes(q) ||
          x.authorName.toLowerCase().includes(q),
      );
    }
    return [...t].sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [bundle.templates, global, user.id, query]);

  const selected = published.find((t) => t.id === selectedId) ?? null;
  const previewValues = useMemo(
    () => (selected ? emptyValuesFromTemplate(selected) : {}),
    [selected],
  );

  const detailOpen = Boolean(selected);

  useEffect(() => {
    if (!detailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [detailOpen]);

  if (!allowed) return null;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface via-surface to-canvas shadow-soft">
        <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-secondary/10 blur-3xl" />
        <div className="relative px-6 py-5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">Biblioteca</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">
            Catálogo de <span className="font-medium text-slate-800">formularios cuyo diseño ya fue aprobado</span> y
            publicado para la empresa. Las áreas los seleccionan en <span className="font-medium text-primary">Ejecución</span>{" "}
            para capturar datos en borradores de ejecución.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <div className="rounded-xl border border-line bg-white/90 px-4 py-2 shadow-sm">
              <div className="text-2xl font-bold tabular-nums text-secondary">{published.length}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">publicados</div>
            </div>
            {!global && (
              <p className="self-center text-xs text-slate-500">
                Solo ve formularios de los que usted es autor del diseño.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="card-erp p-4 text-sm">
        <label className="block font-medium text-slate-700">
          <span className="mb-1 block text-xs text-slate-500">Buscar (id, nombre, autor del diseño)</span>
          <input
            className="input-erp max-w-md py-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar…"
          />
        </label>
      </div>

      {published.length === 0 ? (
        <div className="card-erp py-16 text-center text-sm text-slate-600">
          No hay formularios publicados{!global ? " en su ámbito" : ""}.
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {published.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className="group w-full rounded-2xl border border-line bg-surface p-4 text-left shadow-sm transition hover:border-secondary/40 hover:shadow-md"
                onClick={() => setSelectedId(t.id)}
              >
                <div className="font-semibold text-slate-900 group-hover:text-secondary">{t.name}</div>
                <div className="mt-1 text-xs text-slate-600">{t.description || "Sin descripción"}</div>
                <div className="mt-2 text-[10px] text-slate-500">
                  Autor diseño: <span className="font-medium text-slate-700">{t.authorName}</span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-400">{t.id}</div>
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-500">
                  <span>v{t.version}</span>
                  <span>{t.fields.length} campos</span>
                  {t.publishedAt && (
                    <time dateTime={t.publishedAt}>
                      Publicado{" "}
                      {new Date(t.publishedAt).toLocaleDateString("es", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {detailOpen && selected ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 p-4 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-detail-title"
          onClick={(e) => e.target === e.currentTarget && setSelectedId(null)}
        >
          <div
            className="my-4 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:my-8 sm:max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-r from-secondary to-emerald-600 px-5 py-4 pr-12 text-white">
              <button
                type="button"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
                onClick={() => setSelectedId(null)}
                aria-label="Cerrar"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <h2 id="library-detail-title" className="text-lg font-bold">
                Formulario publicado
              </h2>
              <p className="mt-0.5 text-xs font-medium text-white/90">{selected.name}</p>
            </div>
            <div className="max-h-[min(70vh,720px)] space-y-4 overflow-y-auto p-5 sm:max-h-[min(75vh,800px)]">
              <p className="text-xs text-slate-600">
                Disponible en <strong>Ejecución</strong> para captura. Vista previa de estructura (sin datos reales).
              </p>
              <div className="rounded-xl border border-line bg-canvas/50 p-4 shadow-inner">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Estructura</div>
                <div className="max-h-72 overflow-y-auto pr-1">
                  <RecordFormFields
                    template={selected}
                    values={previewValues}
                    onChange={() => {}}
                    readOnly
                    showErrors={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
