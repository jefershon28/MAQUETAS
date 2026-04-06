import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TEMPLATE_LIFECYCLE_LABELS } from "@/types/domain";
import type { FormRecord, FormTemplate } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";
import { mockApi } from "@/services/mockApi";
import { uid } from "@/services/repository";
import { RecordFormFields } from "@/components/RecordFormFields";
import { computeDerivedValues, validateFormState } from "@/services/formEngine";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";

function applyDefaults(tpl: FormTemplate, values: Record<string, string>) {
  const out = { ...values };
  for (const f of tpl.fields) {
    if ((out[f.id] ?? "") === "" && f.defaultValue) out[f.id] = f.defaultValue;
  }
  return out;
}

export function ExecutionPage() {
  const { user, bundle, runApi } = useAppState();
  const allowed = can(user.role, "execute_forms");

  const publishedTemplates = useMemo(
    () => bundle.templates.filter((t) => t.lifecycleStatus === "published"),
    [bundle.templates],
  );

  const [templateId, setTemplateId] = useState(
    () => bundle.templates.find((t) => t.lifecycleStatus === "published")?.id ?? "",
  );

  useEffect(() => {
    if (publishedTemplates.length === 0) return;
    if (!publishedTemplates.some((t) => t.id === templateId)) {
      setTemplateId(publishedTemplates[0]!.id);
    }
  }, [publishedTemplates, templateId]);

  const tpl =
    publishedTemplates.find((t) => t.id === templateId) ?? publishedTemplates[0] ?? bundle.templates[0]!;

  const [activeId, setActiveId] = useState<string | null>(null);
  const active = bundle.records.find((r) => r.id === activeId) ?? null;

  const [values, setValues] = useState<Record<string, string>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autosaveState, setAutosaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const autosaveN = useRef(0);

  const latest = useRef({ active, values, tpl, user });
  latest.current = { active, values, tpl, user };

  useEffect(() => {
    if (active) setTemplateId(active.templateId);
  }, [active?.id]);

  useEffect(() => {
    if (!active) {
      setValues({});
      return;
    }
    setValues(applyDefaults(tpl, active.values));
    setShowErrors(false);
  }, [active?.id, tpl.id]);

  const derived = useMemo(() => computeDerivedValues(tpl.fields, values), [tpl.fields, values]);
  const validation = useMemo(
    () => validateFormState(tpl.fields, values),
    [tpl.fields, values],
  );

  const persist = useCallback(
    async (rec: FormRecord, merged: Record<string, string>, snap?: boolean) => {
      setSaving(true);
      setAutosaveState("saving");
      const { user: u } = latest.current;
      let next: FormRecord = {
        ...rec,
        values: { ...merged },
        templateVersion: tpl.version,
      };
      if (snap) {
        const hist = [
          ...next.versionHistory,
          {
            at: new Date().toISOString(),
            by: u.id,
            byName: u.name,
            values: { ...merged },
            note: "Snapshot",
          },
        ].slice(-30);
        next = { ...next, versionHistory: hist };
      }
      const res = await runApi(mockApi.saveRecord(u, next), undefined);
      setSaving(false);
      if (res) {
        setAutosaveState("saved");
        return res;
      }
      setAutosaveState("error");
      return undefined;
    },
    [runApi, tpl.version],
  );

  const debouncedSave = useDebouncedCallback(() => {
    const { active: a, values: v, tpl: t, user: u } = latest.current;
    if (!a || !allowed) return;
    if (a.status !== "draft") return;
    const merged = computeDerivedValues(t.fields, v).merged;
    autosaveN.current += 1;
    const snap = autosaveN.current % 4 === 0;
    void persist({ ...a, values: merged, updatedBy: u.id, updatedByName: u.name }, merged, snap);
  }, 900);

  useEffect(() => {
    debouncedSave();
  }, [values, debouncedSave]);

  const onField = (id: string, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }));
    setAutosaveState("idle");
  };

  const newDraft = async () => {
    if (!tpl) return;
    const rec: FormRecord = {
      id: uid("rec"),
      templateId: tpl.id,
      templateVersion: tpl.version,
      values: applyDefaults(tpl, {}),
      status: "draft",
      createdBy: user.id,
      createdByName: user.name,
      updatedBy: user.id,
      updatedByName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      decisions: [],
      signatures: {},
      versionHistory: [],
    };
    const saved = await runApi(mockApi.saveRecord(user, rec), "Borrador creado");
    if (saved) setActiveId(saved.id);
  };

  if (!allowed) return null;

  if (publishedTemplates.length === 0 || !tpl) {
    return (
      <div className="card-erp border-accent/30 bg-amber-50/80 p-6 text-sm text-slate-800">
        <p className="font-semibold text-slate-900">Sin formularios publicados</p>
        <p className="mt-2 text-slate-700">
          En esta maqueta solo puede operar con formularios cuyo <strong>diseño ya fue aprobado</strong> y figuran en la
          Biblioteca. Cree un diseño en Formularios, envíelo a evaluación y pídale al aprobador que lo publique desde
          Aprobaciones.
        </p>
      </div>
    );
  }

  const mine = bundle.records.filter((r) => r.createdBy === user.id && r.status === "draft");

  return (
    <div className="space-y-6">
      <div className="card-erp border-l-4 border-primary/40 bg-primary/5 p-4 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">Flujo de formularios</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Solo aparecen plantillas <span className="font-medium text-secondary">publicadas</span>. Aquí se capturan
          datos en <span className="font-medium text-slate-800">borradores</span> con autosave. El diseño de nuevos
          formularios y su evaluación se gestionan en Formularios y Aprobaciones (tablero por ciclo de diseño).
        </p>
      </div>
      <header className="card-erp flex flex-wrap items-end gap-4 p-4">
        <label className="text-sm font-medium text-slate-700">
          <span className="mb-1 block text-xs uppercase tracking-wide text-slate-500">Plantilla</span>
          <select
            className="input-erp max-w-xs py-2"
            value={tpl?.id}
            onChange={(e) => setTemplateId(e.target.value)}
          >
            {publishedTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (v{t.version}) · {TEMPLATE_LIFECYCLE_LABELS.published}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn-primary" onClick={() => void newDraft()}>
          Nuevo borrador
        </button>
        <div className="text-xs text-slate-500">
          Autosave:{" "}
          <span className="font-semibold text-slate-700">
            {autosaveState === "saving"
              ? "Guardando…"
              : autosaveState === "saved"
                ? "Guardado"
                : autosaveState === "error"
                  ? "Error al guardar"
                  : "—"}
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="card-erp p-4 text-sm">
          <div className="mb-3 text-sm font-semibold text-slate-900">Mis borradores</div>
          <ul className="max-h-[28rem] space-y-1 overflow-auto">
            {mine.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                    r.id === activeId
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-line bg-surface hover:border-slate-300"
                  }`}
                  onClick={() => {
                    setActiveId(r.id);
                    setShowErrors(false);
                  }}
                >
                  <div className="truncate font-mono text-[10px] text-slate-500">{r.id.slice(0, 18)}…</div>
                  <div className="text-xs font-medium text-slate-800">Borrador</div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="rounded-xl border border-line/80 bg-canvas p-6 shadow-inner">
          <section className="card-erp mx-auto max-w-2xl p-8">
            {!active ? (
              <p className="text-center text-sm text-slate-600">Seleccione un borrador o cree uno nuevo.</p>
            ) : active.status !== "draft" ? (
              <p className="text-center text-sm text-slate-600">
                Este registro no es un borrador editable en esta maqueta. Cree un borrador nuevo para la plantilla
                seleccionada.
              </p>
            ) : (
              <>
                <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-4">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    borrador
                  </span>
                  {saving ? <span className="text-xs text-slate-500">Guardando…</span> : null}
                </div>
                <RecordFormFields
                  template={tpl}
                  values={values}
                  onChange={onField}
                  readOnly={false}
                  showErrors={showErrors || validation.blocking}
                />

                <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
                  <button
                    type="button"
                    className="btn-secondary py-2 text-sm"
                    onClick={() =>
                      void persist({ ...active, values: derived.merged }, derived.merged, true)
                    }
                  >
                    Snapshot versión
                  </button>
                </div>

                {active.versionHistory.length > 0 && (
                  <details className="mt-6 text-sm">
                    <summary className="cursor-pointer font-medium text-slate-800">Historial de versiones</summary>
                    <ul className="mt-2 max-h-40 space-y-1 overflow-auto text-xs text-slate-600">
                      {[...active.versionHistory].reverse().map((h, i) => (
                        <li key={i}>
                          {h.at} — {h.byName}: {h.note ?? "cambio"}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
