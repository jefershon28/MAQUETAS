import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppUser, UserRole } from "@/types/domain";
import type { PersistedBundle } from "@/services/repository";
import { loadBundle, saveBundle } from "@/services/repository";
import type { ApiResult } from "@/services/mockApi";

type Toast = { id: string; type: "success" | "error" | "info"; message: string };

type Ctx = {
  user: AppUser;
  setRole: (role: UserRole) => void;
  bundle: PersistedBundle;
  refresh: () => void;
  setBundle: (b: PersistedBundle) => void;
  runApi: <T>(p: Promise<ApiResult<T>>, okMsg?: string) => Promise<T | undefined>;
  toasts: Toast[];
  dismissToast: (id: string) => void;
};

const AppStateContext = createContext<Ctx | null>(null);

const DEMO_USERS: Record<UserRole, AppUser> = {
  CREATOR: { id: "u_creator", name: "Ing. Procesos", role: "CREATOR" },
  APPROVER: { id: "u_approver", name: "Jefe de Obra", role: "APPROVER" },
  OPERATIVE: { id: "u_op", name: "Técnico de campo", role: "OPERATIVE" },
};

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser>(DEMO_USERS.OPERATIVE);
  const [bundle, setBundleState] = useState<PersistedBundle>(() => loadBundle());
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = useCallback((t: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((x) => [...x, { ...t, id }]);
    setTimeout(() => {
      setToasts((x) => x.filter((y) => y.id !== id));
    }, 4500);
  }, []);

  const refresh = useCallback(() => {
    setBundleState(loadBundle());
  }, []);

  const setBundle = useCallback((b: PersistedBundle) => {
    saveBundle(b);
    setBundleState(b);
  }, []);

  const runApi = useCallback(
    async <T,>(p: Promise<ApiResult<T>>, okMsg?: string) => {
      const r = await p;
      if (!r.ok) {
        pushToast({ type: "error", message: r.error });
        return undefined;
      }
      if (okMsg) pushToast({ type: "success", message: okMsg });
      refresh();
      return r.data;
    },
    [pushToast, refresh],
  );

  const setRole = useCallback((role: UserRole) => {
    setUser(DEMO_USERS[role]);
    pushToast({ type: "info", message: `Rol activo: ${role}` });
  }, [pushToast]);

  const dismissToast = useCallback((id: string) => {
    setToasts((x) => x.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      user,
      setRole,
      bundle,
      refresh,
      setBundle,
      runApi,
      toasts,
      dismissToast,
    }),
    [user, setRole, bundle, refresh, setBundle, runApi, toasts, dismissToast],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const v = useContext(AppStateContext);
  if (!v) throw new Error("AppStateProvider requerido");
  return v;
}
