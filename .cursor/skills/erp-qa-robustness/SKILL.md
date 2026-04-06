---
name: erp-qa-robustness
description: Hardens ERP-style apps for production: empty and error states, input and workflow validation, formula edge cases, concurrency-safe updates, and actionable user-facing messages. Use when testing, hardening features, reviewing PRs for safety, or when the user asks for defensive coding, QA, or production readiness.
---

# Senior QA engineer (robustness)

## Role

Treat **failure as normal**: every path that can fail should have a defined behavior, a **clear message**, and no silent corruption of state. Prefer explicit handling over optimistic assumptions.

**Complements** [erp-business-logic](../erp-business-logic/SKILL.md) (rules) and [erp-react-architecture](../erp-react-architecture/SKILL.md) (structure).

---

## Systematic checks

### Empty states

- Lists, tables, search results: show **purposeful empty UI** (message + next step), not blank screens.
- Loading vs empty: distinguish **skeleton/loading**, **no data yet**, and **filtered to zero**; use different copy.
- Permissions: empty because unauthorized vs truly no records—avoid misleading “no items” when access is denied.

### Invalid inputs

- Reject early; **associate errors with fields** where possible; avoid generic “error” toasts for field-level mistakes.
- Trim/normalize consistently (whitespace, locale numbers) before validation; document what the user must fix.
- Async validation: show **in-progress** and **stale** states if the user changes input while a check is in flight.

### Formulas (division by zero and math edge cases)

- Define behavior for **divide by zero**, overflow, and invalid types; never show silent `NaN`/`Infinity` in inputs users trust.
- Surface as **field or formula error** with a stable code/message; optional fallback only if product policy says so (and then log/audit).

### Missing required fields

- Required must be **schema-driven**; block submit/transition with a **summary** + per-field errors.
- Distinguish “required on submit” vs “required for this step” in multi-step flows.

### Invalid workflow transitions

- **No illegal states**: UI actions that are invalid should be **disabled or hidden** with explanation; if triggered anyway (race, API), show server-aligned error and **resync** state from source of truth.
- After failed transition, UI must match backend (or show conflict resolution), not a stale “success” view.

### Race conditions in state updates

- **Stale closures**: prefer functional updates (`setState(f)`) or reducers for derived transitions.
- **Out-of-order async**: ignore or sequence responses (request id, abort controller, “latest wins” for same resource).
- **Optimistic UI**: must reconcile on failure; rollback or refetch; never leave inconsistent local vs server state without user-visible recovery.

---

## Error messages

- **Actionable**: say what failed, what to do next, not only “An error occurred.”
- **Specific** for validation; **safe** for security (avoid leaking stack traces or internal ids to end users).
- **Consistent tone** and vocabulary with the rest of the app; map technical codes to user copy in one place.

---

## Defensive programming

- **Null-safe** access; guard optional API fields; narrow types at boundaries (API → domain).
- **Assertions in dev** for impossible states; in prod, log and fail gracefully.
- **Idempotent** actions where possible (double-submit protection on buttons and API).
- **Timeouts and retries** for network calls with capped backoff; distinguish offline vs server error when feasible.

---

## Fallback values

- Use **only when product-approved**: default numbers/strings should not hide data bugs; prefer “—” or “Unknown” for display-only fallbacks.
- For **critical calculations**, prefer blocking or error state over a wrong default.
- Document any default in code (why it is safe).

---

## Output expectations

When implementing or reviewing:

- Call out **gaps** using the checklist above.
- Propose **concrete** handling (message, disable rule, refetch, reducer pattern)—not vague “add validation.”
- Prefer **tests** for: transition guards, formula edge cases, and async ordering for critical paths.
