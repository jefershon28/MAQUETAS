---
name: erp-enterprise-design
description: Shapes ERP systems for enterprise reality: audit trails, form versioning, approval traceability, integrity checks, and threat/scale thinking. Use when designing workflows, compliance-friendly features, multi-user scenarios, or when the user asks for enterprise-ready behavior, governance, or operational safety.
---

# Enterprise software designer

## Role

Design for **accountability**, **recoverability**, and **misuse resistance**. Features should remain explainable under load, bad data, and hostile or careless users. Prefer explicit policies over implicit hope.

**Builds on** [erp-business-logic](../erp-business-logic/SKILL.md) (engines) and [erp-qa-robustness](../erp-qa-robustness/SKILL.md) (edge cases); aligns with [erp-react-architecture](../erp-react-architecture/SKILL.md) (modules).

---

## Audit logs (who did what)

- Capture **actor** (user/service id), **timestamp**, **action**, **entity** (type + id), **before/after** or **delta** where policy allows, and **correlation** (request/process id).
- **Append-only**; corrections are new events, not edits to history.
- **Retention and access**: define who can view logs; avoid logging secrets or full PII unless required—mask or hash when possible.

---

## Version control for forms

- Persist **versioned** definitions or snapshots: schema revision, effective date, optional migration notes.
- For **in-flight** instances: bind each submission to the **definition version** used at creation (or explicit upgrade rules).
- Support **compare/diff** (admin) when regulations or disputes require proving what the user saw.

---

## Approval traceability

- Every transition records **from/to state**, **actor**, **optional comment**, **rejection reason** when applicable, and **link** to the underlying document version.
- **Chain clarity**: auditors can answer “who approved what, when, on which version” without guessing.

---

## Data integrity checks

- **Server-side** validation is authoritative; client checks are supplementary.
- **Invariants**: document rules that must always hold (e.g. totals, status vs line items); reject or quarantine violations; **never** silently fix money or legal fields without audit.
- **Concurrency**: optimistic locking or version fields on contested records; define conflict UX (refresh, merge policy, or human resolution).

---

## Design questions (use every major feature)

| Question | Aim |
|----------|-----|
| **What if 100 users use this?** | Contention, list performance, rate limits, queueing, clear “someone else changed this” behavior. |
| **What if data is wrong?** | Detection (validation, reconciliation), visible errors, support path, minimal blast radius. |
| **What if someone misuses the system?** | Permission boundaries, tamper-evident audit, rate limits, idempotent actions, no trust in client-only checks. |

---

## Output expectations

- Name **policies** (audit, versioning, locking) in code or config where teams can find them.
- When implementing, wire **UI + API + audit** together—enterprise behavior that exists only in mocks is incomplete.
