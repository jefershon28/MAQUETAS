import { useCallback, useEffect, useMemo, useState } from "react";
import type { FieldType, FormTemplate, TemplateLifecycleStatus } from "@/types/domain";
import { TEMPLATE_LIFECYCLE_LABELS } from "@/types/domain";
import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";
import { mockApi } from "@/services/mockApi";
import { ObservedDesignCorrectionModal } from "./ObservedDesignCorrectionModal";

const KANBAN_COLS: TemplateLifecycleStatus[] = ["draft", "in_review", "rejected", "published"];

const COL_TITLE: Record<TemplateLifecycleStatus, string> = {
  draft: "Borrador",
  in_review: "En evaluación",
  rejected: "Observado",
  published: "Publicado",
};

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  heading: "Sección",
  text: "Texto",
  number: "Número",
  textarea: "Texto largo",
  date: "Fecha",
  select: "Lista",
};

const COL_THEME: Record<
  TemplateLifecycleStatus,
  { bar: string; badge: string; ring: string; empty: string; icon: "doc" | "eye" | "alert" | "check" }
> = {
  draft: {
    bar: "from-slate-400 to-slate-500",
    badge: "bg-slate-100 text-slate-700 ring-slate-200",
    ring: "ring-slate-200/80",
    empty: "text-slate-400",
    icon: "doc",
  },
  in_review: {
    bar: "from-primary to-blue-600",
    badge: "bg-primary/10 text-primary ring-primary/20",
    ring: "ring-primary/25",
    empty: "text-primary/50",
    icon: "eye",
  },
  rejected: {
    bar: "from-accent to-orange-500",
    badge: "bg-accent/10 text-accent ring-accent/25",
    ring: "ring-accent/25",
    empty: "text-accent/50",
    icon: "alert",
  },
  published: {
    bar: "from-secondary to-emerald-600",
    badge: "bg-secondary/10 text-secondary ring-secondary/20",
    ring: "ring-secondary/25",
    empty: "text-secondary/50",
    icon: "check",
  },
};

function ColIcon({ kind }: { kind: (typeof COL_THEME)[TemplateLifecycleStatus]["icon"] }) {
  if (kind === "doc") {
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
    );
  }
  if (kind === "eye") {
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  if (kind === "alert") {
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
        />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function initials(name: string) {
  const p = name.trim().split(/\s+/).slice(0, 2);
  return p.map((x) => x[0]).join("").toUpperCase() || "?";
}

function TemplateCard({ t, onOpen }: { t: FormTemplate; onOpen: (id: string) => void }) {
  const theme = COL_THEME[t.lifecycleStatus];
  return (
    <li>
      <button
        type="button"
        className="w-full rounded-xl border border-line bg-canvas/50 p-3 text-left shadow-sm transition hover:border-primary/25 hover:bg-white hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        onClick={() => onOpen(t.id)}
      >
        <div className="flex gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-inner ${
              t.lifecycleStatus === "published"
                ? "bg-gradient-to-br from-secondary to-emerald-600"
                : t.lifecycleStatus === "rejected"
                  ? "bg-gradient-to-br from-accent to-orange-500"
                  : t.lifecycleStatus === "in_review"
                    ? "bg-gradient-to-br from-primary to-blue-600"
                    : "bg-gradient-to-br from-slate-400 to-slate-600"
            }`}
          >
            {initials(t.authorName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold leading-snug text-slate-900">{t.name}</div>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">{t.description || "—"}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase ${theme.badge}`}>
                v{t.version}
              </span>
              <span className="font-mono text-[10px] text-slate-400">{t.id.slice(0, 14)}…</span>
            </div>
            {t.lifecycleStatus === "rejected" && t.rejectionReason ? (
              <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-accent">{t.rejectionReason}</p>
            ) : null}
            {t.lifecycleStatus === "published" && t.publishedAt ? (
              <p className="mt-1 text-[10px] text-slate-500">
                Publicado {new Date(t.publishedAt).toLocaleDateString("es")}
              </p>
            ) : null}
          </div>
        </div>
        <p className="mt-2 border-t border-line/60 pt-2 text-center text-[10px] font-medium text-primary">
          Ver detalle y acciones
        </p>
      </button>
    </li>
  );
}

export function ApprovalPage() {
  const { user, bundle, runApi } = useAppState();
  const canViewPipeline = can(user.role, "view_approvals");
  const canEditApprovals = can(user.role, "approve_forms");

  const [detailId, setDetailId] = useState<string | null>(null);
  const [tplRejectOpen, setTplRejectOpen] = useState<string | null>(null);
  const [tplRejectReason, setTplRejectReason] = useState("");
  const [correctionTplId, setCorrectionTplId] = useState<string | null>(null);

  const closeCorrectionModal = useCallback(() => setCorrectionTplId(null), []);

  const detailTpl = detailId ? (bundle.templates.find((x) => x.id === detailId) ?? null) : null;
  const detailTheme = detailTpl ? COL_THEME[detailTpl.lifecycleStatus] : COL_THEME.draft;

  const grouped = useMemo(() => {
    const m: Record<TemplateLifecycleStatus, FormTemplate[]> = {
      draft: [],
      in_review: [],
      rejected: [],
      published: [],
    };
    for (const t of bundle.templates) {
      m[t.lifecycleStatus].push(t);
    }
    return m;
  }, [bundle.templates]);

  const observedMine = useMemo(
    () =>
      bundle.templates.filter((t) => t.lifecycleStatus === "rejected" && t.authorId === user.id),
    [bundle.templates, user.id],
  );

  const correctionTpl = correctionTplId ? (bundle.templates.find((x) => x.id === correctionTplId) ?? null) : null;

  useEffect(() => {
    if (!detailId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailId(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [detailId]);

  if (!canViewPipeline) return null;

  const inEval = grouped.in_review.length;

  const openObserveModal = (id: string) => {
    setDetailId(null);
    setTplRejectOpen(id);
    setTplRejectReason("");
  };

  const approve = (id: string) => {
    void runApi(mockApi.approveTemplate(user, id), "Diseño publicado — el formulario pasa a Biblioteca");
    setDetailId(null);
  };

  const closeDetail = () => setDetailId(null);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface via-surface to-canvas shadow-soft">
        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-24 w-24 rounded-full bg-secondary/5 blur-2xl" />
        <div className="relative px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
                {canEditApprovals ? "Aprobaciones" : "Seguimiento de aprobaciones"}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                {canEditApprovals ? (
                  <>
                    El tablero muestra cómo los <strong>diseños de formularios</strong> avanzan: borrador, evaluación,
                    observación y publicación en <span className="font-medium text-slate-800">Biblioteca</span>. Si es
                    creador y le observaron un diseño, use el panel inferior para subsanarlo aquí mismo (no en
                    Formularios).
                  </>
                ) : (
                  <>
                    Vista del ciclo de diseño. Pulse una tarjeta para ver el detalle. Publicar u observar solo{" "}
                    <span className="font-medium text-slate-800">APPROVER</span>.
                    {user.role === "CREATOR" ? (
                      <>
                        {" "}
                        Como creador, las observaciones a sus diseños se corrigen en este módulo, no en Formularios.
                      </>
                    ) : null}
                  </>
                )}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-white/80 px-4 py-2 text-center shadow-sm backdrop-blur-sm">
              <div className="text-2xl font-bold tabular-nums text-accent">{inEval}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">en evaluación</div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-600">
        Cada tarjeta es un <span className="font-medium">formulario (plantilla)</span>. Los <strong>borradores
        nuevos</strong> se crean y se envían a evaluación desde <span className="font-medium">Formularios</span>. Si el
        diseño queda <strong>observado</strong>, el creador lo corrige aquí en <span className="font-medium">Aprobaciones</span>.
        Esta maqueta no incluye aprobación por cada registro de ejecución.
      </p>

      {user.role === "CREATOR" && observedMine.length > 0 ? (
        <div className="card-erp border-accent/30 bg-orange-50/40 p-5 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-accent">Mis diseños observados</h2>
          <p className="mt-1 text-xs text-slate-600">
            Corrija el diseño según la observación del aprobador, guarde y reenvíe a evaluación.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {observedMine.map((t) => (
              <li
                key={t.id}
                className="flex flex-col gap-2 rounded-xl border border-line bg-white p-4 shadow-sm"
              >
                <div className="font-semibold text-slate-900">{t.name}</div>
                {t.rejectionReason ? (
                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-700">{t.rejectionReason}</p>
                ) : null}
                <button
                  type="button"
                  className="btn-primary mt-1 w-full py-2 text-xs font-semibold"
                  onClick={() => setCorrectionTplId(t.id)}
                >
                  Subsanar diseño
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-4">
        {KANBAN_COLS.map((st) => {
          const theme = COL_THEME[st];
          const list = grouped[st];
          return (
            <div
              key={st}
              className={`flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:shadow-md ${theme.ring} hover:ring-2`}
            >
              <div className={`relative bg-gradient-to-r px-4 py-3 text-white ${theme.bar}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                      <ColIcon kind={theme.icon} />
                    </span>
                    <span className="truncate text-sm font-bold tracking-wide">{COL_TITLE[st]}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/25 px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    {list.length}
                  </span>
                </div>
                <p className="mt-1 text-[10px] font-medium text-white/85">{TEMPLATE_LIFECYCLE_LABELS[st]}</p>
              </div>
              <ul className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
                {list.length === 0 ? (
                  <li className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                    <div className={`mb-2 rounded-full bg-slate-50 p-3 ${theme.empty}`}>
                      <ColIcon kind={theme.icon} />
                    </div>
                    <span className="text-xs font-medium text-slate-400">Sin formularios</span>
                  </li>
                ) : (
                  list.map((t) => <TemplateCard key={t.id} t={t} onOpen={setDetailId} />)
                )}
              </ul>
            </div>
          );
        })}
      </div>

      {detailTpl ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 p-4 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDetail();
          }}
        >
          <div
            className="my-4 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:my-8 sm:max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`relative bg-gradient-to-r px-5 py-4 pr-12 text-white ${detailTheme.bar}`}>
              <button
                type="button"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25"
                onClick={closeDetail}
                aria-label="Cerrar"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <h2 id="tpl-detail-title" className="text-lg font-bold">
                {detailTpl.name}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-white/85">
                <code className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">{detailTpl.id}</code>
                <span className="mx-2 opacity-60">·</span>
                {TEMPLATE_LIFECYCLE_LABELS[detailTpl.lifecycleStatus]}
              </p>
            </div>

            <div className="max-h-[min(72vh,680px)] overflow-y-auto p-5 sm:max-h-[min(78vh,760px)]">
              <p className="text-sm text-slate-700">{detailTpl.description || "Sin descripción."}</p>

              <dl className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-canvas/40 px-3 py-2">
                  <dt className="font-semibold text-slate-500">Autor del diseño</dt>
                  <dd className="mt-0.5 text-slate-800">{detailTpl.authorName}</dd>
                </div>
                <div className="rounded-lg border border-line bg-canvas/40 px-3 py-2">
                  <dt className="font-semibold text-slate-500">Versión</dt>
                  <dd className="mt-0.5 text-slate-800">v{detailTpl.version}</dd>
                </div>
                <div className="rounded-lg border border-line bg-canvas/40 px-3 py-2 sm:col-span-2">
                  <dt className="font-semibold text-slate-500">Última actualización</dt>
                  <dd className="mt-0.5 text-slate-800">
                    {new Date(detailTpl.updatedAt).toLocaleString("es")}
                  </dd>
                </div>
                {detailTpl.publishedAt ? (
                  <div className="rounded-lg border border-line bg-canvas/40 px-3 py-2 sm:col-span-2">
                    <dt className="font-semibold text-slate-500">Publicado</dt>
                    <dd className="mt-0.5 text-secondary">{new Date(detailTpl.publishedAt).toLocaleString("es")}</dd>
                  </div>
                ) : null}
                {detailTpl.rejectionReason ? (
                  <div className="rounded-lg border border-accent/30 bg-orange-50/80 px-3 py-2 sm:col-span-2">
                    <dt className="font-semibold text-accent">Observación del aprobador</dt>
                    <dd className="mt-0.5 text-slate-800">{detailTpl.rejectionReason}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Campos del formulario</h3>
                <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-canvas/30 text-sm">
                  {detailTpl.fields.map((f) => (
                    <li key={f.id} className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2.5">
                      <div className="min-w-0">
                        <span className="font-medium text-slate-800">{f.label}</span>
                        {f.hint ? <p className="mt-0.5 text-xs text-slate-500">{f.hint}</p> : null}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-semibold text-slate-700">
                          {FIELD_TYPE_LABELS[f.type]}
                        </span>
                        {f.required ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900">
                            Obligatorio
                          </span>
                        ) : null}
                        {f.computed ? (
                          <span className="rounded bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-800">
                            Calculado
                          </span>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Acciones según estado</p>

                {detailTpl.lifecycleStatus === "in_review" && canEditApprovals ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      className="btn-success flex-1 py-3 text-sm font-semibold"
                      onClick={() => approve(detailTpl.id)}
                    >
                      Aprobar y publicar
                    </button>
                    <button
                      type="button"
                      className="flex-1 rounded-xl border border-accent/40 bg-white py-3 text-sm font-semibold text-accent hover:bg-orange-50"
                      onClick={() => openObserveModal(detailTpl.id)}
                    >
                      Observar diseño
                    </button>
                  </div>
                ) : null}

                {detailTpl.lifecycleStatus === "in_review" && !canEditApprovals ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Este formulario está en evaluación. Inicie sesión como <strong>APPROVER</strong> para aprobarlo o
                    observarlo.
                  </p>
                ) : null}

                {detailTpl.lifecycleStatus === "draft" ? (
                  <p className="mt-3 text-sm text-slate-600">
                    En <strong>borrador</strong>: el autor completa el diseño en <span className="font-medium">Formularios</span>{" "}
                    y usa <span className="font-medium">Enviar diseño a evaluación</span> para que aparezca en la columna
                    central.
                  </p>
                ) : null}

                {detailTpl.lifecycleStatus === "rejected" ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-sm text-slate-600">
                      <strong>Observado:</strong> el creador subsana el diseño en{" "}
                      <span className="font-medium">Aprobaciones</span> (panel «Mis diseños observados» o el botón de
                      abajo) y reenvía a evaluación. No hay acción del aprobador hasta que regrese a «En evaluación».
                    </p>
                    {detailTpl.authorId === user.id && user.role === "CREATOR" ? (
                      <button
                        type="button"
                        className="w-full rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-900 sm:w-auto"
                        onClick={() => {
                          setDetailId(null);
                          setCorrectionTplId(detailTpl.id);
                        }}
                      >
                        Subsanar este diseño
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {detailTpl.lifecycleStatus === "published" ? (
                  <p className="mt-3 text-sm text-slate-600">
                    <strong>Publicado:</strong> el formulario está en Biblioteca y puede usarse en Ejecución. En esta
                    maqueta no se puede revertir a borrador desde aquí.
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex justify-end">
                <button type="button" className="btn-secondary py-2 text-sm" onClick={closeDetail}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ObservedDesignCorrectionModal
        template={correctionTpl}
        open={!!correctionTplId && !!correctionTpl}
        onClose={closeCorrectionModal}
      />

      {tplRejectOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setTplRejectOpen(null)}
        >
          <div className="card-erp w-full max-w-md p-6 shadow-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900">Observar diseño del formulario</h3>
            <p className="mt-1 text-xs text-slate-600">
              El formulario vuelve a la columna <strong>Observado</strong>; el autor recibe notificación y subsana el
              diseño en <strong>Aprobaciones</strong> (portal del creador).
            </p>
            <textarea
              className="input-erp mt-4 min-h-[100px] w-full text-sm"
              placeholder="Motivo de la observación (obligatorio)"
              value={tplRejectReason}
              onChange={(e) => setTplRejectReason(e.target.value)}
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="btn-secondary py-2 text-sm" onClick={() => setTplRejectOpen(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                onClick={async () => {
                  const r = await runApi(
                    mockApi.rejectTemplate(user, tplRejectOpen, tplRejectReason),
                    "Observación registrada — el formulario vuelve a la columna Observado",
                  );
                  if (r) {
                    setTplRejectOpen(null);
                    setTplRejectReason("");
                  }
                }}
              >
                Enviar observación
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
