import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { FieldDef, FormTemplate, VisibilityRule } from "@/types/domain";
import { TEMPLATE_LIFECYCLE_LABELS } from "@/types/domain";
import { RecordFormFields } from "@/components/RecordFormFields";
import { useAppState } from "@/contexts/AppStateContext";
import { mockApi } from "@/services/mockApi";
import {
  CanvasPreviewField,
  FieldInspector,
  IconAlign,
  IconCalc,
  IconCalendar,
  IconGrip,
  IconHash,
  IconHeading,
  IconList,
  IconMail,
  IconSpark,
  IconText,
  IconUser,
  newId,
  type PaletteTab,
} from "./formDesignParts";

type BuilderPhase = "build" | "settings" | "publish";

export type TemplateDesignEditorProps = {
  pickerMode: "drafts-only" | "none";
  /** Required when pickerMode is "none" */
  fixedTemplateId?: string;
  bannerVariant: "create" | "correction";
  /** Invoked when a fixed-template flow ends (e.g. re-submitted to review) */
  onWorkflowComplete?: () => void;
  /** Hide top lifecycle info card (e.g. modal already shows observation) */
  embeddedInModal?: boolean;
};

export function TemplateDesignEditor({
  pickerMode,
  fixedTemplateId,
  bannerVariant,
  onWorkflowComplete,
  embeddedInModal,
}: TemplateDesignEditorProps) {
  const { user, bundle, runApi } = useAppState();

  const draftTemplates = useMemo(
    () => bundle.templates.filter((t) => t.lifecycleStatus === "draft"),
    [bundle.templates],
  );

  const [tplId, setTplId] = useState<string>(() => {
    if (pickerMode === "drafts-only") {
      const drafts = bundle.templates.filter((t) => t.lifecycleStatus === "draft");
      return drafts[0]?.id ?? "";
    }
    return fixedTemplateId ?? "";
  });

  useEffect(() => {
    if (pickerMode !== "drafts-only") return;
    if (tplId && draftTemplates.some((t) => t.id === tplId)) return;
    setTplId(draftTemplates[0]?.id ?? "");
  }, [pickerMode, draftTemplates, tplId]);

  useEffect(() => {
    if (pickerMode !== "none" || !fixedTemplateId) return;
    setTplId(fixedTemplateId);
  }, [pickerMode, fixedTemplateId]);

  const lifecycleRow = bundle.templates.find((t) => t.id === tplId);
  const lifecycleStatus = lifecycleRow?.lifecycleStatus ?? "draft";
  const designerLocked = lifecycleStatus === "in_review" || lifecycleStatus === "published";

  const [phase, setPhase] = useState<BuilderPhase>("build");
  const [paletteTab, setPaletteTab] = useState<PaletteTab>("basic");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FieldDef[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = bundle.templates.find((x) => x.id === tplId);
    if (!t) return;
    setName(t.name);
    setDescription(t.description);
    setFields(t.fields);
    setSelectedId(null);
  }, [tplId, bundle.templates]);

  useEffect(() => {
    if (pickerMode !== "none" || !fixedTemplateId) return;
    const t = bundle.templates.find((x) => x.id === fixedTemplateId);
    if (!t) {
      onWorkflowComplete?.();
      return;
    }
    if (t.lifecycleStatus !== "rejected" || t.authorId !== user.id) {
      onWorkflowComplete?.();
    }
  }, [pickerMode, fixedTemplateId, bundle.templates, user.id, onWorkflowComplete]);

  const loadTpl = (id: string) => {
    const t = bundle.templates.find((x) => x.id === id);
    if (!t) return;
    setTplId(t.id);
    setName(t.name);
    setDescription(t.description);
    setFields(t.fields);
    setSelectedId(null);
  };

  const save = async () => {
    if (designerLocked || !lifecycleRow) return;
    await runApi(
      mockApi.saveTemplate(user, { ...lifecycleRow, name, description, fields }),
      "Cambios guardados",
    );
  };

  const newTemplate = async () => {
    const label = window.prompt("Nombre de la nueva plantilla", "Nueva plantilla");
    if (label === null) return;
    const t = await runApi(mockApi.createDraftTemplate(user, label), "Plantilla borrador creada");
    if (t) {
      setTplId(t.id);
      setPhase("build");
    }
  };

  const sendTemplateToEvaluation = async () => {
    const current = bundle.templates.find((x) => x.id === tplId);
    if (!current) return;
    const r = await runApi(
      mockApi.submitTemplateToReview(user, tplId),
      bannerVariant === "correction" ? "Diseño reenviado a evaluación" : "Diseño enviado a evaluación",
    );
    if (r && pickerMode === "none") onWorkflowComplete?.();
  };

  const insertFields = (items: FieldDef[]) => {
    if (designerLocked) return;
    setFields((prev) => [...prev, ...items]);
    const last = items[items.length - 1];
    if (last) setSelectedId(last.id);
  };

  const addHeading = () =>
    insertFields([
      {
        id: newId("heading"),
        label: "Título de sección",
        type: "heading",
        hint: "Subtítulo opcional",
      },
    ]);

  const addShortText = () => insertFields([{ id: newId("text"), label: "Campo de texto", type: "text" }]);

  const addEmail = () =>
    insertFields([
      {
        id: newId("email"),
        label: "Correo electrónico",
        type: "text",
        required: true,
        pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
        patternMessage: "Ingrese un correo válido",
        hint: "ejemplo@empresa.com",
      },
    ]);

  const addNumber = () => insertFields([{ id: newId("num"), label: "Número", type: "number", min: 0 }]);

  const addParagraph = () => insertFields([{ id: newId("area"), label: "Párrafo", type: "textarea" }]);

  const addDate = () =>
    insertFields([
      {
        id: newId("date"),
        label: "Fecha",
        type: "date",
        hint: "Seleccione la fecha del registro",
      },
    ]);

  const addDropdown = () =>
    insertFields([
      {
        id: newId("sel"),
        label: "Selección",
        type: "select",
        options: [
          { value: "a", label: "Opción A" },
          { value: "b", label: "Opción B" },
        ],
      },
    ]);

  const addFullName = () =>
    insertFields([
      { id: newId("first"), label: "Nombre", type: "text", required: true },
      { id: newId("last"), label: "Apellidos", type: "text", required: true },
    ]);

  const addCalculated = () =>
    insertFields([
      {
        id: newId("calc"),
        label: "Total calculado",
        type: "number",
        computed: true,
        formula: "cantidad * precio",
      },
    ]);

  const addPaymentAmount = () =>
    insertFields([
      {
        id: newId("monto"),
        label: "Monto",
        type: "number",
        required: true,
        min: 0,
        hint: "Importe en moneda seleccionada",
      },
    ]);

  const addCurrency = () =>
    insertFields([
      {
        id: newId("moneda"),
        label: "Moneda",
        type: "select",
        required: true,
        options: [
          { value: "PEN", label: "PEN — Sol" },
          { value: "USD", label: "USD — Dólar" },
        ],
      },
    ]);

  const addPaymentRef = () =>
    insertFields([
      {
        id: newId("ref_pago"),
        label: "Referencia / voucher",
        type: "text",
        hint: "Número de operación o comprobante",
      },
    ]);

  const addInfoHeading = () =>
    insertFields([
      {
        id: newId("info"),
        label: "Información",
        type: "heading",
        hint: "Texto fijo visible para el usuario",
      },
    ]);

  const addSpacerHeading = () =>
    insertFields([
      {
        id: newId("sep"),
        label: "—",
        type: "heading",
        hint: "Separador visual",
      },
    ]);

  const addWidgetNote = () =>
    insertFields([
      {
        id: newId("nota"),
        label: "Nota / código",
        type: "textarea",
        hint: "Observaciones o datos de integración",
      },
    ]);

  const removeField = (id: string) => {
    if (designerLocked) return;
    setFields((f) => f.filter((x) => x.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const patchField = (id: string, patch: Partial<FieldDef>) => {
    if (designerLocked) return;
    setFields((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const setVisibility = (id: string, rule: VisibilityRule | undefined) => {
    if (designerLocked) return;
    setFields((rows) =>
      rows.map((r) => {
        if (r.id !== id) return r;
        return { ...r, visibleWhen: rule ? [rule] : undefined };
      }),
    );
  };

  const moveField = (id: string, dir: -1 | 1) => {
    if (designerLocked) return;
    setFields((rows) => {
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) return rows;
      const j = i + dir;
      if (j < 0 || j >= rows.length) return rows;
      const next = [...rows];
      const t = next[i]!;
      next[i] = next[j]!;
      next[j] = t;
      return next;
    });
  };

  const reorderFields = (fromId: string, toId: string) => {
    if (designerLocked) return;
    setFields((prev) => {
      const from = prev.findIndex((x) => x.id === fromId);
      const to = prev.findIndex((x) => x.id === toId);
      if (from < 0 || to < 0 || from === to) return prev;
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      return next;
    });
  };

  const selected = fields.find((f) => f.id === selectedId) ?? null;

  const version = lifecycleRow?.version ?? 1;
  const previewTemplate: FormTemplate = useMemo(
    () => ({
      id: tplId,
      name,
      description,
      version,
      fields,
      updatedAt: new Date().toISOString(),
      updatedBy: user.id,
      lifecycleStatus,
      authorId: lifecycleRow?.authorId ?? user.id,
      authorName: lifecycleRow?.authorName ?? user.name,
      publishedAt: lifecycleRow?.publishedAt,
      rejectionReason: lifecycleRow?.rejectionReason,
    }),
    [description, fields, lifecycleRow, lifecycleStatus, name, tplId, user.id, user.name, version],
  );

  const paletteBasic: { label: string; icon: ReactNode; onClick: () => void }[] = [
    { label: "Encabezado", icon: <IconHeading />, onClick: addHeading },
    { label: "Texto corto", icon: <IconText />, onClick: addShortText },
    { label: "Correo", icon: <IconMail />, onClick: addEmail },
    { label: "Número", icon: <IconHash />, onClick: addNumber },
    { label: "Párrafo", icon: <IconAlign />, onClick: addParagraph },
    { label: "Fecha", icon: <IconCalendar />, onClick: addDate },
    { label: "Lista desplegable", icon: <IconList />, onClick: addDropdown },
    { label: "Nombre completo", icon: <IconUser />, onClick: addFullName },
  ];

  const palettePayments: { label: string; icon: ReactNode; onClick: () => void }[] = [
    { label: "Monto", icon: <IconHash />, onClick: addPaymentAmount },
    { label: "Moneda", icon: <IconList />, onClick: addCurrency },
    { label: "Referencia de pago", icon: <IconText />, onClick: addPaymentRef },
  ];

  const paletteAdvanced = [{ label: "Campo calculado", icon: <IconCalc />, onClick: addCalculated }];

  const paletteWidgets: { label: string; icon: ReactNode; onClick: () => void }[] = [
    { label: "Bloque informativo", icon: <IconHeading />, onClick: addInfoHeading },
    { label: "Separador", icon: <IconAlign />, onClick: addSpacerHeading },
    { label: "Nota / integración", icon: <IconSpark />, onClick: addWidgetNote },
  ];

  const paletteCurrent =
    paletteTab === "basic"
      ? paletteBasic
      : paletteTab === "payments"
        ? palettePayments
        : paletteTab === "advanced"
          ? paletteAdvanced
          : paletteWidgets;

  if (pickerMode === "drafts-only" && draftTemplates.length === 0) {
    return (
      <div className="card-erp space-y-4 border-primary/20 bg-primary/5 p-8 text-center">
        <p className="font-semibold text-slate-900">Sin borradores de diseño</p>
        <p className="text-sm text-slate-600">
          Este módulo sirve para <strong>crear formularios nuevos</strong>. Si un aprobador observó un diseño, subsánelo
          desde <span className="font-medium text-slate-800">Aprobaciones</span> (portal del creador).
        </p>
        <button type="button" className="btn-primary" onClick={() => void newTemplate()}>
          Nueva plantilla
        </button>
      </div>
    );
  }

  if (!lifecycleRow) {
    return (
      <div className="card-erp p-6 text-sm text-slate-600">
        No se encontró la plantilla. Cierre el cuadro y vuelva a intentarlo.
      </div>
    );
  }

  return (
    <div className={embeddedInModal ? "flex min-h-0 flex-col gap-0" : "flex min-h-[calc(100vh-8rem)] flex-col gap-0"}>
      {!embeddedInModal ? (
        <div className="card-erp mb-4 space-y-3 border-primary/20 bg-primary/5 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">
            {bannerVariant === "create" ? "Creación de formularios nuevos" : "Subsanación de diseño observado"}
          </p>
          <p className="text-xs leading-relaxed text-slate-600">
            {bannerVariant === "create" ? (
              <>
                Aquí solo trabaja <strong>borradores nuevos</strong>: diseñe, guarde y envíe a evaluación. Si el
                aprobador deja <strong>observaciones</strong> al diseño, corríjalas en{" "}
                <span className="font-medium text-slate-800">Aprobaciones</span>, no en este módulo.
              </>
            ) : (
              <>
                Ajuste el diseño según la observación, guarde y reenvíe a evaluación. El aprobador lo verá de nuevo en la
                columna «En evaluación».
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/20">
              {TEMPLATE_LIFECYCLE_LABELS[lifecycleStatus]}
            </span>
            {bannerVariant === "correction" && lifecycleRow.rejectionReason ? (
              <span className="text-xs text-accent">Observación: {lifecycleRow.rejectionReason}</span>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="card-erp mb-4 flex flex-wrap items-center justify-between gap-4 border-line p-4">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/80 p-1">
          {(
            [
              { id: "build" as const, label: "CONSTRUIR" },
              { id: "settings" as const, label: "CONFIGURACIÓN" },
              { id: "publish" as const, label: "PUBLICAR" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              className={`rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition ${
                phase === s.id ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
              onClick={() => setPhase(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="hidden sm:inline text-slate-500">
            {designerLocked ? "Diseño bloqueado en este estado." : "Guarde antes de enviar a evaluación."}
          </span>
          {pickerMode === "drafts-only" ? (
            <select
              className="input-erp max-w-[220px] py-2 text-sm"
              value={tplId}
              onChange={(e) => loadTpl(e.target.value)}
            >
              {draftTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {TEMPLATE_LIFECYCLE_LABELS[t.lifecycleStatus]}
                </option>
              ))}
            </select>
          ) : (
            <span className="max-w-[200px] truncate text-xs font-medium text-slate-800">{lifecycleRow.name}</span>
          )}
          {pickerMode === "drafts-only" ? (
            <button type="button" className="btn-secondary py-2 text-xs font-semibold" onClick={() => void newTemplate()}>
              Nueva plantilla
            </button>
          ) : null}
          {!designerLocked && (
            <button type="button" className="btn-primary py-2" onClick={() => void save()}>
              Guardar
            </button>
          )}
          {!designerLocked && lifecycleStatus === "draft" && (
            <button
              type="button"
              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900"
              onClick={() => void sendTemplateToEvaluation()}
            >
              Enviar diseño a evaluación
            </button>
          )}
          {!designerLocked && lifecycleStatus === "rejected" && (
            <button
              type="button"
              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900"
              onClick={() => void sendTemplateToEvaluation()}
            >
              Reenviar a evaluación
            </button>
          )}
        </div>
      </div>

      {phase === "settings" && (
        <div className="card-erp space-y-6 p-6">
          <h2 className="text-lg font-semibold text-slate-900">Configuración del formulario</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Nombre del formulario
              <input
                className="input-erp mt-2"
                disabled={designerLocked}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Descripción interna
              <input
                className="input-erp mt-2"
                disabled={designerLocked}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>
          <p className="text-sm text-slate-500">
            ID plantilla: <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs">{tplId}</code>
          </p>
          {!designerLocked && (
            <button type="button" className="btn-secondary" onClick={() => void save()}>
              Guardar configuración
            </button>
          )}
        </div>
      )}

      {phase === "publish" && (
        <div className="card-erp space-y-4 p-6">
          <h2 className="text-lg font-semibold text-slate-900">Evaluación y publicación del diseño</h2>
          <p className="text-sm text-slate-600">
            {bannerVariant === "create" ? (
              <>
                1) Termine el diseño y pulse <strong>Enviar diseño a evaluación</strong>. 2) El{" "}
                <span className="font-medium text-slate-800">Aprobador</span> revisa en{" "}
                <span className="font-medium text-slate-800">Aprobaciones</span>. 3) Si observa el diseño, usted lo
                subsana en <span className="font-medium text-slate-800">Aprobaciones</span> (mismo módulo). 4) Tras
                aprobarse, el formulario pasa a <span className="font-medium text-secondary">Biblioteca</span>.
              </>
            ) : (
              <>
                Tras corregir y <strong>Reenviar a evaluación</strong>, el diseño vuelve a la columna central del tablero.
                El flujo de observaciones se gestiona íntegramente en <span className="font-medium">Aprobaciones</span>.
              </>
            )}
          </p>
          <p className="text-sm text-slate-600">
            En producción: instanciación en base de datos y vínculo a microservicios tras la publicación del diseño.
          </p>
          <div className="rounded-xl border border-line bg-canvas p-4 font-mono text-xs text-slate-700">
            {`POST /api/forms/${tplId}/records`}
          </div>
          <button
            type="button"
            className="btn-secondary text-sm"
            onClick={() => void navigator.clipboard.writeText(tplId)}
          >
            Copiar ID de plantilla
          </button>
        </div>
      )}

      {phase === "build" && (
        <div className="grid flex-1 gap-4 lg:grid-cols-[minmax(220px,260px)_minmax(0,1fr)_minmax(280px,320px)]">
          <aside className="card-erp flex flex-col overflow-hidden">
            <div className="border-b border-line bg-slate-50/80 px-3 py-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Elementos</div>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-white p-1 shadow-sm">
                {(
                  [
                    { id: "basic" as const, label: "Básico" },
                    { id: "payments" as const, label: "Pagos" },
                    { id: "advanced" as const, label: "Avanzado" },
                    { id: "widgets" as const, label: "Widgets" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`rounded-lg py-2 text-[11px] font-semibold ${
                      paletteTab === t.id ? "bg-primary text-white shadow-sm" : "text-slate-600"
                    }`}
                    onClick={() => setPaletteTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              {paletteCurrent.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left text-sm text-slate-800 transition hover:border-line hover:bg-canvas"
                  onClick={item.onClick}
                >
                  <span className="text-primary">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
            {pickerMode === "drafts-only" ? (
              <div className="border-t border-line p-3">
                <button
                  type="button"
                  className="w-full rounded-xl border border-dashed border-line py-2 text-xs font-medium text-slate-500 hover:border-primary hover:text-primary"
                  onClick={async () => {
                    const created = await runApi(mockApi.createDraftTemplate(user, "Nuevo formulario"), "Formulario creado");
                    if (created) loadTpl(created.id);
                  }}
                >
                  + Nuevo formulario en blanco
                </button>
              </div>
            ) : null}
          </aside>

          <div className="flex min-h-[520px] flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2 shadow-sm">
              <div className="inline-flex rounded-xl bg-canvas p-1">
                <button
                  type="button"
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                    !preview ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-white"
                  }`}
                  onClick={() => setPreview(false)}
                >
                  Editor
                </button>
                <button
                  type="button"
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                    preview ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-white"
                  }`}
                  onClick={() => setPreview(true)}
                >
                  Vista previa
                </button>
              </div>
              <p className="text-xs text-slate-500">
                {preview ? "Prueba validación y fórmulas con datos ficticios." : "Arrastre el asa para reordenar."}
              </p>
            </div>

            <div className="flex min-h-[480px] flex-1 justify-center overflow-auto rounded-xl border border-line/60 bg-canvas p-6 shadow-inner">
              {preview ? (
                <div className="card-erp w-full max-w-xl p-8 shadow-card">
                  <h2 className="mb-6 border-b border-line pb-4 text-2xl font-semibold text-slate-900">{name}</h2>
                  {fields.length === 0 ? (
                    <p className="text-center text-sm text-slate-500">Sin campos para previsualizar.</p>
                  ) : (
                    <RecordFormFields
                      template={previewTemplate}
                      values={previewValues}
                      onChange={(id, v) => setPreviewValues((prev) => ({ ...prev, [id]: v }))}
                      showErrors
                    />
                  )}
                  <div className="mt-8 flex justify-center">
                    <button type="button" className="btn-success pointer-events-none opacity-70" disabled>
                      Enviar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card-erp w-full max-w-xl p-8 shadow-card">
                  <input
                    className="mb-6 w-full border-0 border-b-2 border-transparent bg-transparent text-2xl font-semibold text-slate-900 outline-none transition focus:border-primary disabled:opacity-60"
                    disabled={designerLocked}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Título del formulario"
                  />
                  {fields.length === 0 ? (
                    <div className="rounded-xl border-2 border-dashed border-line py-16 text-center text-sm text-slate-500">
                      Añada elementos desde la paleta izquierda.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {fields.map((f) => (
                        <div
                          key={f.id}
                          className={`flex gap-2 rounded-xl border p-2 transition ${
                            dragId === f.id ? "opacity-60" : ""
                          } ${selectedId === f.id ? "border-primary ring-2 ring-primary/20" : "border-line bg-white"}`}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (designerLocked) return;
                            if (dragId && dragId !== f.id) reorderFields(dragId, f.id);
                            setDragId(null);
                          }}
                        >
                          <div
                            draggable={!designerLocked}
                            onDragStart={(e) => {
                              if (designerLocked) return;
                              setDragId(f.id);
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", f.id);
                            }}
                            onDragEnd={() => setDragId(null)}
                            className={`flex shrink-0 items-start pt-3 text-slate-400 ${designerLocked ? "cursor-not-allowed opacity-40" : "cursor-grab hover:text-primary active:cursor-grabbing"}`}
                            title={designerLocked ? "Reorden deshabilitado" : "Arrastrar para reordenar"}
                          >
                            <IconGrip />
                          </div>
                          <button
                            type="button"
                            className="min-w-0 flex-1 rounded-lg p-3 text-left"
                            onClick={() => setSelectedId(f.id)}
                          >
                            <CanvasPreviewField field={f} />
                            <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-400">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{f.id}</span>
                              <span>{f.type}</span>
                              {f.required ? <span className="text-accent">requerido</span> : null}
                              {f.computed ? <span className="text-secondary">calculado</span> : null}
                            </div>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-8 flex justify-center">
                    <span className="btn-success pointer-events-none opacity-80">Enviar</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="card-erp flex max-h-[720px] flex-col overflow-hidden">
            <div className="border-b border-line px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-900">Propiedades</h3>
              <p className="text-xs text-slate-500">
                {preview ? "Desactive la vista previa para editar." : "Campo seleccionado en el lienzo"}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {preview ? (
                <p className="text-sm text-slate-500">
                  Vuelva a <span className="font-semibold">Editor</span> para modificar campos.
                </p>
              ) : !selected ? (
                <p className="text-sm text-slate-500">Seleccione un campo en el formulario.</p>
              ) : (
                <FieldInspector
                  field={selected}
                  fields={fields}
                  onPatch={(p) => patchField(selected.id, p)}
                  onVisibility={setVisibility}
                  onRemove={() => removeField(selected.id)}
                  onMove={(d) => moveField(selected.id, d)}
                />
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
