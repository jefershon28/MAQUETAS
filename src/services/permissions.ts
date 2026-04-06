import type { AppUser, UserRole } from "@/types/domain";

/** `view_approvals`: tablero Kanban de ciclo de diseño; `approve_forms`: publicar u observar diseños (APPROVER); `view_library`: plantillas publicadas. */
export type Action =
  | "design_forms"
  | "execute_forms"
  | "approve_forms"
  | "view_approvals"
  | "view_library"
  | "view_records"
  | "view_reports"
  | "view_activity"
  | "view_records_global";

export function can(role: UserRole, action: Action): boolean {
  switch (action) {
    case "design_forms":
      return role === "CREATOR";
    case "execute_forms":
      return role === "OPERATIVE" || role === "CREATOR";
    case "approve_forms":
      return role === "APPROVER";
    case "view_approvals":
      return role === "CREATOR" || role === "APPROVER" || role === "OPERATIVE";
    case "view_library":
      return role === "CREATOR" || role === "APPROVER" || role === "OPERATIVE";
    case "view_records":
      return role === "CREATOR" || role === "APPROVER" || role === "OPERATIVE";
    case "view_reports":
      return role === "CREATOR" || role === "APPROVER" || role === "OPERATIVE";
    case "view_activity":
      return role === "CREATOR" || role === "APPROVER" || role === "OPERATIVE";
    case "view_records_global":
      return role === "CREATOR" || role === "APPROVER";
    default:
      return false;
  }
}

export function assertCan(user: AppUser, action: Action) {
  if (!can(user.role, action)) {
    throw new Error("No autorizado para esta acción");
  }
}
