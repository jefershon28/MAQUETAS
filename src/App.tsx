import { useEffect, useMemo, useState } from "react";
import type { UserRole } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { can, type Action } from "@/services/permissions";
import { FormBuilderPage } from "@/modules/forms/FormBuilderPage";
import { ExecutionPage } from "@/modules/execution/ExecutionPage";
import { ApprovalPage } from "@/modules/approvals/ApprovalPage";
import { RecordsPage } from "@/modules/records/RecordsPage";
import { ReportsPage } from "@/modules/reports/ReportsPage";
import { LibraryPage } from "@/modules/library/LibraryPage";

const TAB_DEFS = [
  { id: "builder" as const, label: "Formularios", action: "design_forms" as const satisfies Action },
  { id: "exec" as const, label: "Ejecución", action: "execute_forms" as const satisfies Action },
  { id: "approval" as const, label: "Aprobaciones", action: "view_approvals" as const satisfies Action },
  { id: "library" as const, label: "Biblioteca", action: "view_library" as const satisfies Action },
  { id: "records" as const, label: "Registros", action: "view_records" as const satisfies Action },
  { id: "reports" as const, label: "Reportes", action: "view_reports" as const satisfies Action },
  { id: "activity" as const, label: "Actividad", action: "view_activity" as const satisfies Action },
] as const;

type AppTabId = (typeof TAB_DEFS)[number]["id"];

function NotificationInbox() {
  const { user, bundle, setBundle } = useAppState();
  const [open, setOpen] = useState(false);
  const mine = useMemo(
    () =>
      [...bundle.notifications]
        .filter((n) => n.userId === user.id)
        .sort((a, b) => (a.at < b.at ? 1 : -1)),
    [bundle.notifications, user.id],
  );
  const unreadCount = mine.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        className={`relative rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
          unreadCount > 0
            ? "border-primary/40 bg-primary/10 text-primary"
            : "border-line bg-surface text-slate-600 hover:border-primary/30"
        }`}
        onClick={() => {
          setOpen((o) => !o);
          if (unreadCount > 0) {
            setBundle({
              ...bundle,
              notifications: bundle.notifications.map((n) =>
                n.userId === user.id ? { ...n, read: true } : n,
              ),
            });
          }
        }}
        aria-expanded={open}
        aria-label="Notificaciones"
      >
        Notificaciones
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-h-80 overflow-auto rounded-xl border border-line bg-surface py-2 shadow-card">
          {mine.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-slate-500">Sin mensajes.</p>
          ) : (
            <ul className="divide-y divide-line text-xs">
              {mine.map((n) => (
                <li key={n.id} className={`px-3 py-2 ${n.read ? "opacity-70" : "bg-primary/5"}`}>
                  <div className="font-semibold text-slate-900">{n.title}</div>
                  <div className="mt-0.5 leading-relaxed text-slate-600">{n.body}</div>
                  <div className="mt-1 text-[10px] text-slate-400">{new Date(n.at).toLocaleString("es")}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  const { user, setRole, toasts, dismissToast } = useAppState();

  const visibleTabs = useMemo(
    () => TAB_DEFS.filter((t) => can(user.role, t.action)),
    [user.role],
  );

  const [tab, setTab] = useState<AppTabId>("approval");

  useEffect(() => {
    setTab((current) => {
      if (visibleTabs.some((t) => t.id === current)) return current;
      return visibleTabs[0]?.id ?? "approval";
    });
  }, [user.role, visibleTabs]);

  const mainClass =
    tab === "builder"
      ? "mx-auto max-w-[1600px] px-4 py-6 lg:px-6"
      : tab === "library"
        ? "mx-auto max-w-6xl px-4 py-6 xl:max-w-7xl"
        : "mx-auto max-w-6xl px-4 py-6";

  return (
    <div className="min-h-screen bg-canvas">
      <header className="card-erp rounded-none border-x-0 border-t-0 shadow-soft">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-4 lg:px-6">
          <div>
            <div className="text-lg font-semibold tracking-tight text-slate-900">ERP Formularios</div>
            <div className="text-xs text-slate-500">Construcción · operación en campo · trazabilidad</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Rol</span>
            {(["CREATOR", "APPROVER", "OPERATIVE"] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  user.role === r
                    ? "bg-primary text-white shadow-sm"
                    : "border border-line bg-surface text-slate-700 hover:border-primary/40"
                }`}
                onClick={() => setRole(r)}
              >
                {r}
              </button>
            ))}
            <NotificationInbox />
            <span className="ml-1 text-xs text-slate-600">{user.name}</span>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1600px] flex-wrap gap-1 border-t border-line px-4 py-2 lg:px-6">
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className={mainClass}>
        {tab === "builder" && <FormBuilderPage />}
        {tab === "exec" && <ExecutionPage />}
        {tab === "approval" && <ApprovalPage />}
        {tab === "library" && <LibraryPage />}
        {tab === "records" && <RecordsPage />}
        {tab === "reports" && <ReportsPage />}
        {tab === "activity" && <ActivityPanel />}
      </main>

      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-left text-sm shadow-card ${
              t.type === "error"
                ? "border-danger/30 bg-red-50 text-red-900"
                : t.type === "success"
                  ? "border-secondary/30 bg-emerald-50 text-emerald-900"
                  : "border-line bg-surface text-slate-800"
            }`}
            onClick={() => dismissToast(t.id)}
          >
            {t.message}
          </button>
        ))}
      </div>
    </div>
  );
}

function ActivityPanel() {
  const { bundle, user } = useAppState();
  if (!can(user.role, "view_activity")) return null;
  return (
    <div className="card-erp p-6 text-sm">
      <h3 className="text-base font-semibold text-slate-900">Actividad reciente</h3>
      <p className="text-xs text-slate-500">{bundle.activity.length} eventos</p>
      <ul className="mt-4 max-h-96 space-y-2 overflow-auto text-xs text-slate-700">
        {bundle.activity.map((a) => (
          <li key={a.id} className="rounded-xl border border-line bg-surface px-3 py-2">
            <span className="text-slate-500">{new Date(a.at).toLocaleString()}</span> —{" "}
            <span className="font-medium text-slate-900">{a.userName}</span> — {a.action} / {a.entity}
            {a.detail ? <span className="text-slate-500"> — {a.detail}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
