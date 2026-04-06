import { useMemo, useRef } from "react";

export function useDebouncedCallback<T extends (...a: unknown[]) => void>(fn: T, ms: number): T {
  const ref = useRef(fn);
  ref.current = fn;
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);

  return useMemo(() => {
    const deb = (...args: unknown[]) => {
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => {
        ref.current(...args);
      }, ms);
    };
    return deb as unknown as T;
  }, [ms]);
}
