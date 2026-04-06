import { useEffect } from "react";
import type { FormTemplate } from "@/types/domain";
import { TemplateDesignEditor } from "@/modules/forms/TemplateDesignEditor";

type Props = {
  template: FormTemplate | null;
  open: boolean;
  onClose: () => void;
};

export function ObservedDesignCorrectionModal({ template, open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !template) return null;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-center overflow-y-auto bg-slate-900/45 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="observed-correction-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="my-4 flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-gradient-to-r from-accent/90 to-orange-600 px-5 py-4 text-white">
          <div className="min-w-0">
            <h2 id="observed-correction-title" className="text-lg font-bold">
              Portal del creador — subsanar observación
            </h2>
            <p className="mt-1 text-sm font-medium text-white/90">{template.name}</p>
            {template.rejectionReason ? (
              <p className="mt-2 max-h-28 overflow-y-auto rounded-lg bg-black/15 px-3 py-2 text-xs leading-relaxed text-white/95">
                {template.rejectionReason}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="shrink-0 rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/25"
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
        <div className="max-h-[min(85vh,840px)] min-h-0 overflow-y-auto p-4">
          <TemplateDesignEditor
            key={template.id}
            pickerMode="none"
            fixedTemplateId={template.id}
            bannerVariant="correction"
            embeddedInModal
            onWorkflowComplete={onClose}
          />
        </div>
      </div>
    </div>
  );
}
