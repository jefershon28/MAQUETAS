import type { FieldDef, VisibilityRule } from "@/types/domain";

export type FieldErrors = Record<string, string[]>;

function cmp(a: string, b: string, op: VisibilityRule["op"]): boolean {
  const av = a.trim();
  const bv = (b ?? "").trim();
  switch (op) {
    case "eq":
      return av === bv;
    case "neq":
      return av !== bv;
    case "empty":
      return av === "";
    case "notEmpty":
      return av !== "";
    case "gt":
    case "gte":
    case "lt":
    case "lte": {
      const na = parseFloat(av.replace(",", "."));
      const nb = parseFloat(bv.replace(",", "."));
      if (Number.isNaN(na) || Number.isNaN(nb)) return false;
      if (op === "gt") return na > nb;
      if (op === "gte") return na >= nb;
      if (op === "lt") return na < nb;
      return na <= nb;
    }
    default:
      return false;
  }
}

export function isFieldVisible(field: FieldDef, values: Record<string, string>): boolean {
  if (!field.visibleWhen?.length) return true;
  return field.visibleWhen.every((r) => cmp(values[r.fieldId] ?? "", r.value ?? "", r.op));
}

export function parseNumber(raw: string): number | null {
  const v = parseFloat(String(raw).replace(",", ".").trim());
  return Number.isFinite(v) ? v : null;
}

function validateSingleField(field: FieldDef, raw: string, values: Record<string, string>): string[] {
  if (field.type === "heading") return [];
  const errs: string[] = [];
  const visible = isFieldVisible(field, values);
  if (!visible && !field.required) return errs;

  const v = raw ?? "";
  if (field.required && visible && v.trim() === "") {
    errs.push("Campo obligatorio");
  }
  if (v.trim() === "") return errs;

  if (field.type === "number") {
    const n = parseNumber(v);
    if (n === null) errs.push("Número inválido");
    else {
      if (field.min !== undefined && n < field.min) errs.push(`Mínimo ${field.min}`);
      if (field.max !== undefined && n > field.max) errs.push(`Máximo ${field.max}`);
    }
  }
  if (field.pattern) {
    try {
      const re = new RegExp(field.pattern);
      if (!re.test(v)) errs.push(field.patternMessage ?? "Formato inválido");
    } catch {
      errs.push("Formato inválido");
    }
  }
  return errs;
}

function tokenizeFormula(expr: string): string[] {
  const s = expr.replace(/\s+/g, "");
  if (!s) return [];
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i]!;
    if ("+-*/()".includes(ch)) {
      out.push(ch);
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j]!)) j++;
      out.push(s.slice(i, j));
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < s.length && /[a-zA-Z0-9_]/.test(s[j]!)) j++;
      out.push(s.slice(i, j));
      i = j;
      continue;
    }
    throw new Error(`Carácter inválido en fórmula: ${ch}`);
  }
  return out;
}

type NumTok = { k: "num"; v: number };
type SymTok = { k: "sym"; v: string };
type VarTok = { k: "var"; name: string };

function toTokens(tokens: string[]): (NumTok | SymTok | VarTok)[] {
  const out: (NumTok | SymTok | VarTok)[] = [];
  for (const t of tokens) {
    if (/^[0-9]+(\.[0-9]+)?$/.test(t)) {
      out.push({ k: "num", v: parseFloat(t) });
    } else if ("+-*/()".includes(t)) {
      out.push({ k: "sym", v: t });
    } else {
      out.push({ k: "var", name: t });
    }
  }
  return out;
}

/** Evalúa expresión aritmética con variables; sin eval() */
export function evaluateFormulaExpr(
  expr: string,
  variables: Record<string, number>,
): { ok: true; value: number } | { ok: false; error: string } {
  try {
    const raw = tokenizeFormula(expr);
    const toks = toTokens(raw);
    let i = 0;

    const peek = () => toks[i];
    const consume = () => toks[i++]!;

    function readFactor(): number {
      const t = peek();
      if (!t) throw new Error("Expresión incompleta");
      if (t.k === "num") {
        consume();
        return t.v;
      }
      if (t.k === "var") {
        consume();
        const v = variables[t.name];
        if (v === undefined || Number.isNaN(v)) throw new Error(`Variable no numérica: ${t.name}`);
        return v;
      }
      if (t.k === "sym" && t.v === "(") {
        consume();
        const inner = readExpr();
        const cl = peek();
        if (!cl || cl.k !== "sym" || cl.v !== ")") throw new Error("Falta )");
        consume();
        return inner;
      }
      throw new Error("Factor inválido");
    }

    function readTerm(): number {
      let left = readFactor();
      while (true) {
        const t = peek();
        if (!t || t.k !== "sym" || (t.v !== "*" && t.v !== "/")) break;
        const op = consume() as SymTok;
        const right = readFactor();
        if (op.v === "*") left = left * right;
        else {
          if (right === 0) throw new Error("División por cero");
          left = left / right;
        }
      }
      return left;
    }

    function readExpr(): number {
      let left = readTerm();
      while (true) {
        const t = peek();
        if (!t || t.k !== "sym" || (t.v !== "+" && t.v !== "-")) break;
        const op = consume() as SymTok;
        const right = readTerm();
        left = op.v === "+" ? left + right : left - right;
      }
      return left;
    }

    const n = readExpr();
    if (i !== toks.length) throw new Error("Expresión sobrante");
    if (!Number.isFinite(n)) throw new Error("Resultado no finito");
    return { ok: true, value: n };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error en fórmula";
    return { ok: false, error: msg };
  }
}

export function buildVariableMap(
  fields: FieldDef[],
  values: Record<string, string>,
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const f of fields) {
    const raw = values[f.id] ?? "";
    const n = parseNumber(raw);
    if (n !== null) map[f.id] = n;
  }
  return map;
}

export function computeDerivedValues(
  fields: FieldDef[],
  values: Record<string, string>,
): { merged: Record<string, string>; formulaErrors: Record<string, string> } {
  const merged = { ...values };
  const formulaErrors: Record<string, string> = {};
  const computed = fields.filter((f) => f.computed && f.formula);

  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const field of computed) {
      const vars = buildVariableMap(fields, merged);
      const res = evaluateFormulaExpr(field.formula!, vars);
      if (!res.ok) {
        formulaErrors[field.id] = res.error;
        const next = "";
        if ((merged[field.id] ?? "") !== next) {
          merged[field.id] = next;
          changed = true;
        }
      } else {
        const next = String(Math.round(res.value * 1000000) / 1000000);
        if ((merged[field.id] ?? "") !== next) {
          merged[field.id] = next;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  return { merged, formulaErrors };
}

export function validateFormState(
  fields: FieldDef[],
  values: Record<string, string>,
): { errors: FieldErrors; formulaErrors: Record<string, string>; blocking: boolean } {
  const { merged, formulaErrors } = computeDerivedValues(fields, values);
  const errors: FieldErrors = {};
  let blocking = Object.keys(formulaErrors).length > 0;

  for (const f of fields) {
    if (f.type === "heading") continue;
    if (f.computed) continue;
    if (!isFieldVisible(f, merged)) continue;
    const errs = validateSingleField(f, merged[f.id] ?? "", merged);
    if (errs.length) {
      errors[f.id] = errs;
      blocking = true;
    }
  }
  return { errors, formulaErrors, blocking };
}

export function canApproveRecord(
  fields: FieldDef[],
  values: Record<string, string>,
): { ok: boolean; reasons: string[] } {
  const { errors, formulaErrors, blocking } = validateFormState(fields, values);
  const reasons: string[] = [];
  if (blocking) {
    if (Object.keys(formulaErrors).length) reasons.push("Hay errores en fórmulas");
    if (Object.keys(errors).length) reasons.push("Hay campos obligatorios o inválidos");
  }
  return { ok: !blocking && reasons.length === 0, reasons };
}
