import { useAppState } from "@/contexts/AppStateContext";
import { can } from "@/services/permissions";
import { TemplateDesignEditor } from "./TemplateDesignEditor";

export function FormBuilderPage() {
  const { user } = useAppState();
  if (!can(user.role, "design_forms")) return null;
  return <TemplateDesignEditor pickerMode="drafts-only" bannerVariant="create" />;
}
