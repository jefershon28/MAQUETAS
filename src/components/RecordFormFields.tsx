import type { FieldDef, FormTemplate } from "@/types/domain";
import {
  computeDerivedValues,
  isFieldVisible,
  validateFormState,
  type FieldErrors,
} from "@/services/formEngine";

export function RecordFormFields({
  template,
  values,
  onChange,
  readOnly,
  showErrors,
}: {
  template: FormTemplate;
  values: Record<string, string>;
  onChange: (id: string, v: string) => void;
  readOnly?: boolean;
  showErrors?: boolean;
}) {
  const { merged } = computeDerivedValues(template.fields, values);
  const { errors, formulaErrors } = validateFormState(template.fields, values);

  const displayErrors: FieldErrors = showErrors ? errors : {};
  const displayFormula = showErrors ? formulaErrors : {};

  return (
    <div className="space-y-5">
      {template.fields.map((f) => (
        <FieldRow
          key={f.id}
          field={f}
          value={merged[f.id] ?? ""}
          merged={merged}
          errors={displayErrors[f.id]}
          formulaErr={displayFormula[f.id]}
          onChange={onChange}
          readOnly={readOnly || !!f.computed}
        />
      ))}
    </div>
  );
}

function FieldRow({
  field,
  value,
  merged,
  errors,
  formulaErr,
  onChange,
  readOnly,
}: {
  field: FieldDef;
  value: string;
  merged: Record<string, string>;
  errors?: string[];
  formulaErr?: string;
  onChange: (id: string, v: string) => void;
  readOnly?: boolean;
}) {
  if (!isFieldVisible(field, merged)) return null;

  if (field.type === "heading") {
    return (
      <div className="border-b border-line pb-2">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{field.label}</h2>
        {field.hint ? <p className="mt-1 text-sm text-slate-500">{field.hint}</p> : null}
      </div>
    );
  }

  const errText = [
    ...(errors ?? []),
    ...(formulaErr ? [`Fórmula: ${formulaErr}`] : []),
  ].join(" · ");

  return (
    <div className="block">
      <label className="block text-sm font-medium text-slate-800">
        {field.label}
        {field.required ? <span className="text-danger"> *</span> : null}
        {field.computed ? (
          <span className="ml-2 text-xs font-normal text-slate-500">(calculado)</span>
        ) : null}
      </label>
      {field.hint ? <p className="mt-1 text-xs text-slate-500">{field.hint}</p> : null}
      {field.type === "textarea" ? (
        <textarea
          className="input-erp mt-2 min-h-[88px] resize-y"
          rows={3}
          value={value}
          disabled={readOnly}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      ) : field.type === "select" ? (
        <select
          className="input-erp mt-2"
          value={value}
          disabled={readOnly}
          onChange={(e) => onChange(field.id, e.target.value)}
        >
          <option value="">Seleccionar…</option>
          {(field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          className="input-erp mt-2"
          type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
          value={value}
          disabled={readOnly}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      )}
      {errText ? <p className="mt-1.5 text-xs font-medium text-danger">{errText}</p> : null}
    </div>
  );
}
