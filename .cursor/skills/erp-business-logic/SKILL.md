---
name: erp-business-logic
description: Implements production-grade ERP behavior: form validation, formula evaluation, field dependencies, approval state machines with audit trails, execution with drafts and auto-calculation, and role-based UI enforcement. Use when replacing mocks with real rules, building form engines, approval workflows, execution flows, or permission systems.
---

# ERP business logic engineer

## Role

Implement **operational truth** in code: rules live in testable modules (services, pure functions, hooks), not in JSX or random `setState`. Prefer explicit state machines and append-only audit data over ad-hoc flags.

**Works with** [erp-react-architecture](../erp-react-architecture/SKILL.md): place engines under `modules/` and shared primitives under `services/` / `hooks/`.

---

## 1. Form engine

### Field validation

- **Schema-first**: each field has type, constraints (required, min/max, pattern, custom), and optional async rules.
- **Layers**: field errors → step/section errors → form-level errors (e.g. cross-field).
- **API**: `validateField(id, value, ctx)`, `validateForm(state)` returning a **normalized** error map `{ fieldId: messages[] }`.
- **No silent passes**: invalid state must be representable and observable (for approvals and execution).

### Formula parser

- **Do not use** raw `eval` or `new Function` on user-defined strings without a hardened pipeline.
- **Default approach**: parse expressions to an AST (e.g. small parser or vetted library), then **evaluate** with a whitelist of functions and variable bindings from form state (`fieldId` → value).
- **Bindings**: inject only allowed identifiers (form fields, named constants); reject unknown symbols.
- **Outputs**: support number/text/boolean; define behavior for division by zero and type mismatches (surface as validation or execution errors, not silent `NaN` UI).

### Field dependencies (visibility / enablement)

- **Declarative rules**: each field lists conditions, e.g. `visibleWhen: (ctx) => boolean`, `enabledWhen`, built from the same `ctx` (values + metadata).
- **Order**: resolve dependency graph (topological) or evaluate in stable field order; avoid circular deps—detect and fail fast in dev.
- **UX**: hidden fields must not block submit unless business rules say otherwise; document whether hidden values are cleared or preserved.

---

## 2. Approval workflow

### Status transitions

- Model as a **finite state machine**: states, events, `transition(current, event, ctx) → next | error`.
- **Guards**: `canApprove(ctx)` must require:

  - form/execution validity (see integration below);
  - correct assignee / stage;
  - role permissions (see section 4).

- **cannot approve if invalid**: the approve action calls shared validation (same rules as submission); transition is rejected with a stable error code/message.

### Comments, rejection, audit

- **Comments**: optional or required per transition; store author id, timestamp, text; cap length; sanitize display.
- **Rejection reasons**: enumerated list + optional free text where policy allows; required on reject transitions.
- **Audit log** (append-only): for each significant action record at minimum: `id`, `timestamp`, `actorId`, `action` (e.g. `SUBMIT`, `APPROVE`, `REJECT`, `COMMENT`), `fromStatus`, `toStatus`, `correlationId` (document/process id), `payload` (sanitized, no secrets). Never mutate past entries; corrections are new events.

---

## 3. Execution engine

### Real-time validation

- On value change: run field rules + affected formulas + dependent visibility; debounce async checks where needed.
- Keep UI responsive: batch updates; expose `isValidating` for loading indicators.

### Auto-calculation

- After any input change, recompute **derived fields** in deterministic order (same as formula dependency order).
- Mark derived fields read-only in UI; persist server-side if backend is source of truth, or send full snapshot per save policy.

### Draft saving

- Persist **draft** separately from **submitted** records: version, `updatedAt`, optional optimistic locking.
- **Save triggers**: explicit save, debounced auto-save, on blur—choose per UX; handle failures and conflict (refresh or merge policy).
- Draft must still respect validation for actions that require it (e.g. cannot “submit” from draft without passing full validation).

---

## 4. Role system

- **Capabilities**: fine-grained strings, e.g. `form.edit`, `approval.approve`, `execution.run`, `report.export`.
- **Single source**: roles → capabilities resolved in one module; consumed by hooks (`usePermission('approval.approve')`) and services (authorize before mutations).
- **UI**: disable or hide destructive/primary actions when unauthorized; prefer disable + tooltip over silent failure.
- **Defense in depth**: **always** enforce on service/API layer if present; client checks are UX only unless app is fully offline-first with same rules embedded.

---

## Integration checklist

Before shipping a feature:

- [ ] Approve/reject uses same validity rules as submit where required.
- [ ] Audit log entries for all state changes and auth-sensitive actions.
- [ ] Formulas and permissions covered by unit tests for critical paths.
- [ ] No duplicate business rules between unrelated components—shared validators/state machine.

## Additional resources

- For folder layout and UI separation, see [erp-react-architecture](../erp-react-architecture/SKILL.md).
