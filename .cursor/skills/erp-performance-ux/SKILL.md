---
name: erp-performance-ux
description: Optimizes React ERP UIs for speed and usability: render discipline, list virtualization, form responsiveness, and UX patterns for feedback and fewer clicks. Use when improving performance, reducing re-renders, large tables/lists, perceived latency, or when the user asks for smooth UX or non-blocking interactions.
---

# Performance and UX optimization engineer

## Role

Ship interfaces that feel **instant** and **light**: measure what matters (interaction latency, list scroll, form typing), avoid premature micro-optimization, and fix real bottlenecks (expensive renders, unbounded DOM, blocking work on the main thread).

**Complements** [erp-react-architecture](../erp-react-architecture/SKILL.md) and [erp-qa-robustness](../erp-qa-robustness/SKILL.md) (correctness still wins over raw speed).

---

## Rendering

### Reduce unnecessary re-renders

- **Stabilize identity** where children re-render unnecessarily: move state down; avoid lifting state above heavy subtrees without need.
- **Split contexts**: wide context that changes often forces large trees to re-render—prefer smaller providers or prop drilling for stable subtrees.
- **Memoize expensive pure subtrees** with `React.memo` when props are stable and the child is costly.

### useMemo / useCallback (use deliberately)

- **useMemo**: for **non-trivial derived values** (large lists filtered/sorted, heavy objects passed to memoized children). Avoid memoizing every trivial computation—cost of memo can exceed benefit.
- **useCallback**: when the function is a **dependency** of `useEffect` / other hooks, or passed to **`React.memo`** children that would otherwise see new references every render. Do not wrap every inline handler by default.
- **Rule of thumb**: profile or observe actual jank first; fix the top offender (often context + large lists + inline object props).

---

## Large lists and tables

- **Virtualize** long lists/tables (windowing): render only visible rows + overscan; keep row components light.
- **Stable row keys** and avoid inline objects/functions per row when virtualization library passes props—follow the chosen library’s perf notes.
- **Pagination or incremental load** as an alternative when virtualization is not viable; avoid loading unbounded rows into memory.

---

## Forms and interaction speed

- **Debounce** expensive validation or server checks (search-as-you-type, async rules); keep **sync** rules immediate for snappy field feedback.
- **Batch updates** where frameworks allow; avoid cascading `setState` loops in tight input handlers.
- **Controlled vs uncontrolled**: for very high-frequency inputs, consider uncontrolled + ref sync, or libraries built for perf—only when profiling shows input lag.
- **Do not block typing** on network: show local state first, reconcile validation after.

---

## UX rules

### Minimize clicks

- Default sensible values; combine steps when safe; preserve context (filters, selection) across navigation.
- Primary actions visible without redundant confirmation unless destructive or irreversible.

### Immediate feedback

- **Optimistic UI** only where rollback is defined (see QA skill); otherwise show **instant** pending state (spinner on button, skeleton, inline “Saving…”).
- **Toasts** for background completion; **inline** for field-level outcomes.

### No unnecessary blocking

- Prefer **non-modal** progress for long work; modals only when user must decide or work cannot continue.
- **Yield the main thread**: chunk heavy client work (`requestIdleCallback`, `setTimeout(0)` splits, Web Workers for very heavy transforms).
- **Suspense / lazy** for large routes or heavy panels—pair with meaningful fallbacks, not blank flashes.

---

## Output expectations

When optimizing:

- State **what** was slow (renders, list size, validation) and **what** changed (memo boundaries, virtualization, debounce ms).
- Avoid blanket “add useMemo everywhere”; prefer structural fixes (smaller components, less shared volatile state).
