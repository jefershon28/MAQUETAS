import type { FormRecord, FormTemplate } from "@/types/domain";
import type { PersistedBundle } from "@/services/repository";
import {
  appendActivity,
  appendNotification,
  loadBundle,
  saveBundle,
  uid,
  upsertRecord,
  upsertTemplate,
} from "@/services/repository";
import type { AppUser } from "@/types/domain";
import { can } from "@/services/permissions";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; code?: string };

async function wrap<T>(fn: () => T, ms = 120): Promise<ApiResult<T>> {
  try {
    await delay(ms);
    return { ok: true, data: fn() };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error desconocido";
    return { ok: false, error: msg };
  }
}

export const mockApi = {
  async getBundle(): Promise<ApiResult<PersistedBundle>> {
    return wrap(() => loadBundle(), 80);
  },

  async saveTemplate(user: AppUser, tpl: FormTemplate): Promise<ApiResult<FormTemplate>> {
    return wrap(() => {
      if (!can(user.role, "design_forms")) throw new Error("Sin permiso para diseñar formularios");
      const b = loadBundle();
      const existing = b.templates.find((x) => x.id === tpl.id);
      if (!existing) throw new Error("Plantilla no encontrada");
      if (existing.lifecycleStatus === "in_review" || existing.lifecycleStatus === "published") {
        throw new Error("No se puede editar: la plantilla está en evaluación o ya fue publicada.");
      }
      const next: FormTemplate = {
        ...existing,
        name: tpl.name,
        description: tpl.description,
        fields: tpl.fields,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
        updatedBy: user.id,
      };
      let b2 = upsertTemplate(b, next);
      b2 = appendActivity(b2, {
        level: "info",
        userId: user.id,
        userName: user.name,
        action: "save_template",
        entity: "template",
        entityId: next.id,
        detail: `v${next.version} · ${next.lifecycleStatus}`,
      });
      saveBundle(b2);
      return next;
    });
  },

  async createDraftTemplate(user: AppUser, initialName: string): Promise<ApiResult<FormTemplate>> {
    return wrap(() => {
      if (!can(user.role, "design_forms")) throw new Error("Sin permiso para diseñar formularios");
      const b = loadBundle();
      const tpl: FormTemplate = {
        id: uid("tpl"),
        name: initialName.trim() || "Nueva plantilla",
        description: "",
        version: 1,
        fields: [
          {
            id: uid("fld"),
            label: "Título del formulario",
            type: "heading",
            hint: "Formulario corporativo — defina variables y lógica antes de enviar a evaluación",
          },
        ],
        updatedAt: new Date().toISOString(),
        updatedBy: user.id,
        lifecycleStatus: "draft",
        authorId: user.id,
        authorName: user.name,
      };
      let b2 = upsertTemplate(b, tpl);
      b2 = appendActivity(b2, {
        level: "info",
        userId: user.id,
        userName: user.name,
        action: "create_template",
        entity: "template",
        entityId: tpl.id,
      });
      saveBundle(b2);
      return tpl;
    });
  },

  async submitTemplateToReview(user: AppUser, templateId: string): Promise<ApiResult<FormTemplate>> {
    return wrap(() => {
      if (!can(user.role, "design_forms")) throw new Error("Solo quien diseña puede enviar a evaluación");
      const b = loadBundle();
      const existing = b.templates.find((x) => x.id === templateId);
      if (!existing) throw new Error("Plantilla no encontrada");
      if (existing.lifecycleStatus !== "draft" && existing.lifecycleStatus !== "rejected") {
        throw new Error("Solo se envían a evaluación plantillas en borrador u observadas en diseño.");
      }
      if (existing.fields.filter((f) => f.type !== "heading").length < 1) {
        throw new Error("Agregue al menos un campo de captura antes de enviar a evaluación.");
      }
      const next: FormTemplate = {
        ...existing,
        lifecycleStatus: "in_review",
        rejectionReason: undefined,
        updatedAt: new Date().toISOString(),
        updatedBy: user.id,
        version: existing.version + 1,
      };
      let b2 = upsertTemplate(b, next);
      b2 = appendActivity(b2, {
        level: "info",
        userId: user.id,
        userName: user.name,
        action: "submit_template_review",
        entity: "template",
        entityId: next.id,
      });
      saveBundle(b2);
      return next;
    });
  },

  async approveTemplate(user: AppUser, templateId: string): Promise<ApiResult<FormTemplate>> {
    return wrap(() => {
      if (!can(user.role, "approve_forms")) throw new Error("Solo el aprobador puede publicar diseños");
      const b = loadBundle();
      const existing = b.templates.find((x) => x.id === templateId);
      if (!existing) throw new Error("Plantilla no encontrada");
      if (existing.lifecycleStatus !== "in_review") throw new Error("La plantilla no está en evaluación.");
      const now = new Date().toISOString();
      const next: FormTemplate = {
        ...existing,
        lifecycleStatus: "published",
        publishedAt: now,
        rejectionReason: undefined,
        updatedAt: now,
        updatedBy: user.id,
        version: existing.version + 1,
      };
      let b2 = upsertTemplate(b, next);
      b2 = appendActivity(b2, {
        level: "info",
        userId: user.id,
        userName: user.name,
        action: "approve_template",
        entity: "template",
        entityId: next.id,
        detail: "Publicada en biblioteca",
      });
      b2 = appendNotification(b2, {
        userId: existing.authorId,
        title: "Formulario aprobado y publicado",
        body: `El diseño «${existing.name}» fue aprobado. Ya está en la Biblioteca y disponible para todas las áreas en Ejecución.`,
      });
      saveBundle(b2);
      return next;
    });
  },

  async rejectTemplate(user: AppUser, templateId: string, reason: string): Promise<ApiResult<FormTemplate>> {
    return wrap(() => {
      if (!can(user.role, "approve_forms")) throw new Error("Solo el aprobador puede observar diseños");
      if (!reason.trim()) throw new Error("Indique el motivo de la observación al diseño.");
      const b = loadBundle();
      const existing = b.templates.find((x) => x.id === templateId);
      if (!existing) throw new Error("Plantilla no encontrada");
      if (existing.lifecycleStatus !== "in_review") throw new Error("La plantilla no está en evaluación.");
      const now = new Date().toISOString();
      const next: FormTemplate = {
        ...existing,
        lifecycleStatus: "rejected",
        rejectionReason: reason.trim(),
        updatedAt: now,
        updatedBy: user.id,
        version: existing.version + 1,
      };
      let b2 = upsertTemplate(b, next);
      b2 = appendActivity(b2, {
        level: "warn",
        userId: user.id,
        userName: user.name,
        action: "reject_template",
        entity: "template",
        entityId: next.id,
        detail: reason.trim(),
      });
      b2 = appendNotification(b2, {
        userId: existing.authorId,
        title: "Diseño de formulario observado",
        body: `«${existing.name}» requiere ajustes: ${reason.trim()}. Subsane el diseño en Aprobaciones (portal del creador) y reenvíe a evaluación.`,
      });
      saveBundle(b2);
      return next;
    });
  },

  async saveRecord(user: AppUser, rec: FormRecord): Promise<ApiResult<FormRecord>> {
    return wrap(() => {
      let b = loadBundle();
      const next: FormRecord = {
        ...rec,
        updatedBy: user.id,
        updatedByName: user.name,
        updatedAt: new Date().toISOString(),
      };
      b = upsertRecord(b, next);
      b = appendActivity(b, {
        level: "info",
        userId: user.id,
        userName: user.name,
        action: "save_record",
        entity: "record",
        entityId: next.id,
      });
      saveBundle(b);
      return next;
    }, 200);
  },
};
