import type { FieldDef, FieldType, VisibilityOp, VisibilityRule } from "@/types/domain";

export const TYPES: FieldType[] = ["heading", "text", "number", "textarea", "date", "select"];
export const OPS: VisibilityOp[] = ["eq", "neq", "gt", "gte", "lt", "lte", "empty", "notEmpty"];

export function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function IconHeading() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h10M4 18h7" />
    </svg>
  );
}
export function IconText() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h8M4 18h12" />
    </svg>
  );
}
export function IconMail() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
      />
    </svg>
  );
}
export function IconHash() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 9h14M5 15h14M9 5l-2 14M15 5l-2 14" />
    </svg>
  );
}
export function IconAlign() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h10M4 18h14" />
    </svg>
  );
}
export function IconCalendar() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5a2.25 2.25 0 002.25-2.25m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5a2.25 2.25 0 012.25 2.25v7.5"
      />
    </svg>
  );
}
export function IconList() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M4.5 6.75h.008v.008H4.5V6.75zm0 5.25h.008v.008H4.5V12zm0 5.25h.008v.008H4.5v-.008z"
      />
    </svg>
  );
}
export function IconUser() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
      />
    </svg>
  );
}
export function IconCalc() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 15.75V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-9A2.25 2.25 0 016 6.75h2.25m9-3H15a2.25 2.25 0 00-2.25 2.25V15"
      />
    </svg>
  );
}
export function IconSpark() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
      />
    </svg>
  );
}
export function IconGrip() {
  return (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M8 6a2 2 0 11-4 0 2 2 0 014 0zm0 6a2 2 0 11-4 0 2 2 0 014 0zm0 6a2 2 0 11-4 0 2 2 0 014 0zm8-12a2 2 0 11-4 0 2 2 0 014 0zm0 6a2 2 0 11-4 0 2 2 0 014 0zm0 6a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

export function CanvasPreviewField({ field: f }: { field: FieldDef }) {
  if (f.type === "heading") {
    return (
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{f.label}</h3>
        {f.hint ? <p className="text-sm text-slate-500">{f.hint}</p> : null}
      </div>
    );
  }
  return (
    <div>
      <div className="text-sm font-medium text-slate-800">
        {f.label}
        {f.required ? <span className="text-danger"> *</span> : null}
      </div>
      {f.hint ? <p className="mt-0.5 text-xs text-slate-500">{f.hint}</p> : null}
      {f.type === "textarea" ? (
        <div className="input-erp mt-2 h-20 cursor-default bg-slate-50" />
      ) : f.type === "select" ? (
        <div className="input-erp mt-2 cursor-default bg-slate-50 text-slate-400">Seleccionar…</div>
      ) : (
        <div className="input-erp mt-2 cursor-default bg-slate-50 text-slate-400">
          {f.type === "date" ? "dd/mm/aaaa" : f.type === "number" ? "0" : "Texto"}
        </div>
      )}
    </div>
  );
}

export function FieldInspector({
  field: f,
  fields,
  onPatch,
  onVisibility,
  onRemove,
  onMove,
}: {
  field: FieldDef;
  fields: FieldDef[];
  onPatch: (p: Partial<FieldDef>) => void;
  onVisibility: (id: string, rule: VisibilityRule | undefined) => void;
  onRemove: () => void;
  onMove: (d: -1 | 1) => void;
}) {
  return (
    <div className="space-y-4 text-sm">
      <div className="flex gap-2">
        <button type="button" className="btn-secondary flex-1 py-2 text-xs" onClick={() => onMove(-1)}>
          Subir
        </button>
        <button type="button" className="btn-secondary flex-1 py-2 text-xs" onClick={() => onMove(1)}>
          Bajar
        </button>
      </div>
      <label className="block font-medium text-slate-700">
        ID
        <input
          className="input-erp mt-1 font-mono text-xs"
          value={f.id}
          onChange={(e) => onPatch({ id: e.target.value })}
        />
      </label>
      <label className="block font-medium text-slate-700">
        Etiqueta
        <input className="input-erp mt-1" value={f.label} onChange={(e) => onPatch({ label: e.target.value })} />
      </label>
      <label className="block font-medium text-slate-700">
        Ayuda / subtítulo
        <input
          className="input-erp mt-1"
          value={f.hint ?? ""}
          onChange={(e) => onPatch({ hint: e.target.value || undefined })}
        />
      </label>
      {f.type !== "heading" && (
        <>
          <label className="block font-medium text-slate-700">
            Tipo
            <select
              className="input-erp mt-1"
              value={f.type}
              onChange={(e) => onPatch({ type: e.target.value as FieldType })}
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input type="checkbox" checked={!!f.required} onChange={(e) => onPatch({ required: e.target.checked })} />
            Obligatorio
          </label>
        </>
      )}
      {f.type === "number" && (
        <div className="grid grid-cols-2 gap-2">
          <label className="font-medium text-slate-700">
            Mín
            <input
              type="number"
              className="input-erp mt-1"
              value={f.min ?? ""}
              onChange={(e) => onPatch({ min: e.target.value === "" ? undefined : Number(e.target.value) })}
            />
          </label>
          <label className="font-medium text-slate-700">
            Máx
            <input
              type="number"
              className="input-erp mt-1"
              value={f.max ?? ""}
              onChange={(e) => onPatch({ max: e.target.value === "" ? undefined : Number(e.target.value) })}
            />
          </label>
        </div>
      )}
      {f.type === "text" && (
        <label className="block font-medium text-slate-700">
          Patrón (regex)
          <input
            className="input-erp mt-1 font-mono text-xs"
            value={f.pattern ?? ""}
            onChange={(e) => onPatch({ pattern: e.target.value || undefined })}
          />
        </label>
      )}
      {f.type !== "heading" && (
        <>
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input type="checkbox" checked={!!f.computed} onChange={(e) => onPatch({ computed: e.target.checked })} />
            Calculado
          </label>
          <label className="block font-medium text-slate-700">
            Fórmula
            <input
              className="input-erp mt-1 font-mono text-xs"
              value={f.formula ?? ""}
              onChange={(e) => onPatch({ formula: e.target.value || undefined })}
            />
          </label>
        </>
      )}
      {f.type === "select" && (
        <label className="block font-medium text-slate-700">
          Opciones (valor|etiqueta)
          <textarea
            className="input-erp mt-1 min-h-[72px] font-mono text-xs"
            value={(f.options ?? []).map((o) => `${o.value}|${o.label}`).join("\n")}
            onChange={(e) => {
              const opts = e.target.value
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean)
                .map((line) => {
                  const [v, lab] = line.split("|");
                  return { value: v?.trim() ?? "", label: lab?.trim() ?? v?.trim() ?? "" };
                });
              onPatch({ options: opts });
            }}
          />
        </label>
      )}
      <div className="rounded-xl border border-line bg-canvas p-3">
        <div className="text-xs font-semibold uppercase text-accent">Visibilidad</div>
        <div className="mt-2 grid gap-2">
          <select
            className="input-erp py-2 text-xs"
            value={f.visibleWhen?.[0]?.fieldId ?? ""}
            onChange={(e) => {
              const fieldId = e.target.value;
              if (!fieldId) {
                onVisibility(f.id, undefined);
                return;
              }
              const cur = f.visibleWhen?.[0];
              onVisibility(f.id, {
                fieldId,
                op: cur?.op ?? "eq",
                value: cur?.value ?? "",
              });
            }}
          >
            <option value="">Siempre visible</option>
            {fields
              .filter((x) => x.id !== f.id && x.type !== "heading")
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label} ({x.id})
                </option>
              ))}
          </select>
          <select
            className="input-erp py-2 text-xs"
            value={f.visibleWhen?.[0]?.op ?? "eq"}
            onChange={(e) => {
              const cur = f.visibleWhen?.[0];
              if (!cur) return;
              onVisibility(f.id, { ...cur, op: e.target.value as VisibilityOp });
            }}
            disabled={!f.visibleWhen?.[0]}
          >
            {OPS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <input
            className="input-erp py-2 text-xs"
            placeholder="Valor"
            value={f.visibleWhen?.[0]?.value ?? ""}
            onChange={(e) => {
              const cur = f.visibleWhen?.[0];
              if (!cur) return;
              onVisibility(f.id, { ...cur, value: e.target.value });
            }}
            disabled={!f.visibleWhen?.[0]}
          />
        </div>
      </div>
      <button
        type="button"
        className="w-full rounded-xl border border-danger/40 py-2 text-sm font-medium text-danger hover:bg-red-50"
        onClick={onRemove}
      >
        Eliminar campo
      </button>
    </div>
  );
}

export type PaletteTab = "basic" | "payments" | "advanced" | "widgets";
