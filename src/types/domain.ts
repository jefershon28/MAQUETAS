export type UserRole = "CREATOR" | "APPROVER" | "OPERATIVE";

export type WorkflowStatus = "draft" | "in_review" | "observed" | "approved";

export type FieldType = "heading" | "text" | "number" | "textarea" | "date" | "select";

export type VisibilityOp =
  | "eq"
  | "neq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "empty"
  | "notEmpty";

export type VisibilityRule = {
  fieldId: string;
  op: VisibilityOp;
  value?: string;
};

/** Ciclo de vida del diseño de la plantilla (no del registro operativo). */
export type TemplateLifecycleStatus = "draft" | "in_review" | "rejected" | "published";

export type FieldDef = {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  patternMessage?: string;
  options?: { value: string; label: string }[];
  /** Expresión con referencias a ids de campo (ej: cantidad * precio) */
  formula?: string;
  /** Si true, el valor es solo lectura (derivado de formula) */
  computed?: boolean;
  /** Todas las reglas deben cumplirse (AND) para mostrar el campo */
  visibleWhen?: VisibilityRule[];
  defaultValue?: string;
  /** Texto de ayuda bajo el control (estilo Jotform) */
  hint?: string;
};

export type FormTemplate = {
  id: string;
  name: string;
  description: string;
  version: number;
  fields: FieldDef[];
  updatedAt: string;
  updatedBy: string;
  lifecycleStatus: TemplateLifecycleStatus;
  /** Autor del diseño (recibe notificaciones al publicar / observar). */
  authorId: string;
  authorName: string;
  publishedAt?: string;
  rejectionReason?: string;
};

export type UserNotification = {
  id: string;
  at: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
};

export type ApprovalDecision = {
  id: string;
  at: string;
  actorId: string;
  actorName: string;
  action: "submit" | "comment" | "approve" | "reject" | "resubmit";
  fromStatus: WorkflowStatus;
  toStatus: WorkflowStatus;
  comment?: string;
  rejectionReason?: string;
};

export type RecordVersionSnapshot = {
  at: string;
  by: string;
  byName: string;
  values: Record<string, string>;
  note?: string;
};

export type Signatures = {
  operative?: { userId: string; userName: string; at: string };
  approver?: { userId: string; userName: string; at: string };
};

export type FormRecord = {
  id: string;
  templateId: string;
  templateVersion: number;
  values: Record<string, string>;
  status: WorkflowStatus;
  createdBy: string;
  createdByName: string;
  updatedBy: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  decisions: ApprovalDecision[];
  signatures: Signatures;
  versionHistory: RecordVersionSnapshot[];
};

export type ActivityLogEntry = {
  id: string;
  at: string;
  level: "info" | "warn" | "error";
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId?: string;
  detail?: string;
};

export type AppUser = {
  id: string;
  name: string;
  role: UserRole;
};

export const WORKFLOW_LABELS: Record<WorkflowStatus, string> = {
  draft: "Borrador",
  in_review: "En revisión",
  observed: "Observado",
  approved: "Aprobado",
};

export const TEMPLATE_LIFECYCLE_LABELS: Record<TemplateLifecycleStatus, string> = {
  draft: "Borrador (diseño)",
  in_review: "En evaluación",
  rejected: "Observado (diseño)",
  published: "Publicado",
};
