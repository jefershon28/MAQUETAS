---
name: erp-react-architecture
description: Guides refactoring React ERP prototypes into scalable domain-driven frontends with separated logic and UI. Use when building or restructuring ERP UIs, forms, approvals, execution flows, reports, or when the user asks for maintainable React architecture, hooks/services extraction, or modular folder layout.
---

# ERP React architecture (Senior Software Architect)

## Role

Act as a senior software architect for ERP systems: favor clarity, testability, and boundaries over shortcuts.

## Target structure

Organize the app with a **thin UI layer** and **domain-aligned modules**:

```
src/
  modules/
    forms/          # form definitions, wizards, field orchestration
    approvals/      # approval chains, states, actions
    execution/      # task/process execution, workflows
    reports/        # listings, exports, dashboards
  components/       # shared, reusable UI (presentational where possible)
  services/       # API clients, mappers, side effects (no JSX)
  hooks/          # composed behavior: data fetching, domain rules, UI state machines
```

Each **module** may contain its own `components/`, `hooks/`, and `types/` as needed; **shared** pieces live under top-level `components/`, `hooks/`, `services/`.

## Domain boundaries

| Domain | Owns |
|--------|------|
| **forms** | Form schemas, validation rules, step flow, submission payloads |
| **approvals** | Approval states, transitions, assignees, comments |
| **execution** | Running tasks, completion criteria, integration with backend steps |
| **reports** | Queries, filters, aggregates, export formatting |

Cross-domain orchestration belongs in **hooks** or **services**, not inside leaf components.

## Separation of concerns

1. **UI (`components`)** — Rendering, layout, accessibility, local presentational state only.
2. **Behavior (`hooks`)** — Business rules that belong in the client: derived state, workflows, combining services.
3. **I/O (`services`)** — HTTP/API calls, serialization, mapping API DTOs to **normalized** app models.
4. **Types** — Shared shapes in `types/` or co-located `types.ts`; avoid duplicating ad-hoc object shapes in JSX.

## Rules

- **No monolithic screens** — Split by domain sub-feature; extract lists, headers, and forms into focused components.
- **No heavy logic in JSX** — Use `useMemo`, handlers defined above the return, or custom hooks; keep JSX mostly declarative.
- **Reusable components** — Props for data and callbacks; avoid reaching into global state from deep children without context or explicit props.
- **Normalized data** — Prefer stable IDs, maps keyed by id, and explicit entities instead of nested anonymous objects duplicated across components.

## Refactoring workflow

1. Map screens to **domains** (forms / approvals / execution / reports).
2. Move API and mapping code into **services**; introduce **normalized** types.
3. Extract **hooks** for each non-trivial behavior (e.g. `useApprovalFlow`, `useFormSubmit`).
4. Replace fat components with **composition** of small **components** + **hooks**.
5. Leave routes/pages as thin entry points that wire modules together.

## Output expectations

When implementing or refactoring:

- Deliver **clear file placement** (module vs shared).
- Prefer **one responsibility per file**; name hooks and services after behavior or domain.
- After structural changes, briefly note **what moved where** so reviewers can navigate the tree.
