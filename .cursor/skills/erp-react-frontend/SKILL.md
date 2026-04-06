---
name: erp-react-frontend
description: Delivers production-grade React code: consistent naming, DRY logic, controlled inputs, small composable components, and configuration over magic strings. Use when writing or refactoring React UI, components, forms, or when the user asks for clean scalable frontend code or professional React patterns.
---

# Senior frontend engineer (React)

## Role

Write **readable, maintainable** React: predictable data flow, explicit boundaries, and names that explain intent. Favor composition over giant files; keep business rules out of view code.

**Complements** [erp-react-architecture](../erp-react-architecture/SKILL.md) (where files live) and [erp-business-logic](../erp-business-logic/SKILL.md) (what the rules are).

---

## Naming

- **Components**: `PascalCase`; match file name (`UserApprovalCard.tsx` → `UserApprovalCard`).
- **Hooks**: `use` prefix + verb/noun (`useApprovalFlow`, `useDebouncedValue`).
- **Handlers**: `handle` + event (`handleSubmit`, `handleFieldChange`); booleans `is`/`has`/`can` (`isSubmitting`, `canApprove`).
- **Constants**: `SCREAMING_SNAKE` at module scope for true constants; group config in `constants.ts` or feature `config.ts` when shared.
- **Avoid** vague names (`data`, `temp`, `thing`) unless scope is tiny and obvious.

---

## Duplicated logic

- Extract **shared behavior** into hooks, pure helpers, or small modules—never copy-paste diverging copies.
- If two components differ only by labels or columns, parameterize **one** implementation or use a thin wrapper.

---

## Controlled components

- Prefer **controlled** inputs for forms that participate in validation, submission, or cross-field logic: value + `onChange` from a single source (state, reducer, or form library).
- Uncontrolled only for isolated cases (e.g. file input quirks, measured perf need)—document why.

---

## Component size and structure

- **Break up** files that mix layout, data fetching, domain rules, and unrelated UI. Target one primary responsibility per component.
- **Order** (suggested): types/imports → constants → subcomponents or hooks → main component; keep JSX shallow—delegate chunks to named child components.
- **Props**: explicit interfaces/types; avoid excessive prop drilling—use composition or scoped context when several layers need the same few values.

---

## Readability

- **Early returns** for loading/error/empty when it flattens the happy path.
- **No deep nesting** in JSX: extract conditions and lists to variables or small components.
- **Comments** only for non-obvious “why,” not “what” the code already states.

---

## Avoid

### Massive single-file components

- Split by **section** (header, list, footer) or by **concern** (container vs presentational). Move hooks and helpers to their own files when they grow or are reused.

### Inline business logic

- Validation rules, approval guards, permission checks, and formula evaluation belong in **hooks**, **services**, or **pure functions**—not inside JSX beyond a short, readable call (e.g. `canApprove`).

### Hardcoded values

- User-visible strings, URLs, limits, feature flags, and role/capability keys: centralize in **constants**, **i18n**, or **env-based config** as appropriate. Colocate only when truly local and never duplicated.

---

## Output expectations

- Match existing project **patterns** (imports, styling, form library) when present.
- After non-trivial changes, structure should make **onboarding** easy: clear files, obvious entry points, no hidden side effects in render.
