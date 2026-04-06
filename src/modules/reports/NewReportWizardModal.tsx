import { useEffect, useMemo, useState } from "react";
import type { FormTemplate } from "@/types/domain";
import type { FormRecord } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { mockApi } from "@/services/mockApi";
import { uid } from "@/services/repository";
import { RecordFormFields } from "@/components/RecordFormFields";
import { computeDerivedValues, validateFormState } from "@/services/formEngine";

function applyDefaults(tpl: FormTemplate, values: Record<string, string>) {
  const out = { ...values };
  for (const f of tpl.fields) {
    if ((out[f.id] ?? "") === "" && f.defaultValue) out[f.id] = f.defaultValue;
  }
  return out;
}

export function NewReportWizardModal({
  open,
  onClose,
  publishedTemplates,
}: {
  open: boolean;
  onClose: () => void;
  publishedTemplates: FormTemplate[];
}) {
  const { user, runApi } = useAppState();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [tplId, setTplId] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  const tpl = useMemo(
    () => publishedTemplates.find((t) => t.id === tplId) ?? null,
    [publishedTemplates, tplId],
  );

  useEffect(() => {
    if (!open) {
      setStep(0);
      setTplId("");
      setValues({});
      setShowErrors(false);
      setSaving(false);
    }
  }, [open]);

  useEffect(() => {
    if (tpl) setValues(applyDefaults(tpl, {}));
  }, [tpl?.id]);

  const derived = tpl ? computeDerivedValues(tpl.fields, values) : { merged: {} as Record<string, string> };
  const validation = tpl ? validateFormState(tpl.fields, values) : { blocking: false };

  const save = async () => {
    if (!tpl) return;
    setShowErrors(true);
    if (validation.blocking) return;
    setSaving(true);
    const rec: FormRecord = {
      id: uid("rec"),
      templateId: tpl.id,
      templateVersion: tpl.version,
      values: derived.merged,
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
    const ok = await runApi(mockApi.saveRecord(user, rec), "Registro guardado — visible en la tabla de reportes");
    setSaving(false);
    if (ok) onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[57] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="card-erp flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-line px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Nuevo registro desde reportes</h3>
          <p className="mt-1 text-xs text-slate-600">
            Paso {step + 1} de 3 · Captura alineada al formulario publicado seleccionado.
          </p>
          <div className="mt-3 flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${step >= i ? "bg-primary" : "bg-slate-200"}`}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 0 && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                1. Seleccione formulario
                <select
                  className="input-erp mt-2 w-full py-2"
                  value={tplId}
                  onChange={(e) => setTplId(e.target.value)}
                >
                  <option value="">—</option>
                  {publishedTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              {publishedTemplates.length === 0 ? (
                <p className="text-sm text-amber-800">No hay formularios publicados. Publique un diseño primero.</p>
              ) : null}
            </div>
          )}

          {step === 1 && tpl ? (
            <div>
              <p className="mb-4 text-sm text-slate-600">2. Complete los campos dinámicos.</p>
              <RecordFormFields
                template={tpl}
                values={values}
                onChange={(id, v) => setValues((prev) => ({ ...prev, [id]: v }))}
                showErrors={showErrors || validation.blocking}
              />
            </div>
          ) : null}

          {step === 2 && tpl ? (
            <div className="text-sm text-slate-700">
              <p className="font-medium text-slate-900">3. Confirmar y guardar</p>
              <p className="mt-2 text-slate-600">
                Se creará un registro en estado borrador para <strong>{tpl.name}</strong>. Podrá filtrarlo y analizarlo
                en esta misma pantalla.
              </p>
              {validation.blocking && showErrors ? (
                <p className="mt-3 text-sm text-accent">Corrija los errores de validación antes de guardar.</p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap justify-between gap-2 border-t border-line px-5 py-3">
          <button type="button" className="btn-secondary py-2 text-sm" onClick={onClose}>
            Cancelar
          </button>
          <div className="flex gap-2">
            {step > 0 ? (
              <button type="button" className="btn-secondary py-2 text-sm" onClick={() => setStep((s) => (s - 1) as 0 | 1 | 2)}>
                Atrás
              </button>
            ) : null}
            {step === 0 ? (
              <button
                type="button"
                className="btn-primary py-2 text-sm disabled:opacity-50"
                disabled={!tplId}
                onClick={() => setStep(1)}
              >
                Siguiente
              </button>
            ) : null}
            {step === 1 ? (
              <button type="button" className="btn-primary py-2 text-sm" onClick={() => setStep(2)}>
                Siguiente
              </button>
            ) : null}
            {step === 2 ? (
              <button
                type="button"
                className="btn-primary py-2 text-sm font-semibold disabled:opacity-50"
                disabled={saving}
                onClick={() => void save()}
              >
                {saving ? "Guardando…" : "Guardar registro"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
