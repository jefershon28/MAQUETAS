export function ReportsHeader({
  search,
  onSearch,
  onOpenFilters,
  filterCount,
  onNewReport,
  onOpenBuilder,
  onOpenColumns,
}: {
  search: string;
  onSearch: (v: string) => void;
  onOpenFilters: () => void;
  filterCount: number;
  onNewReport: () => void;
  onOpenBuilder: () => void;
  onOpenColumns: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
            Centro de reportes y análisis
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Motor de datos dinámicos sobre formularios publicados: explore registros, filtre por variables, agrupe y
            mida métricas como un mini BI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-secondary py-2 text-sm" onClick={onOpenColumns}>
            Columnas
          </button>
          <button type="button" className="btn-secondary py-2 text-sm" onClick={onOpenBuilder}>
            Crear reporte personalizado
          </button>
          <button type="button" className="btn-primary py-2 text-sm font-semibold shadow-sm" onClick={onNewReport}>
            + Nuevo registro
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 md:max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </span>
          <input
            type="search"
            className="input-erp w-full py-2.5 pl-9 text-sm"
            placeholder="Buscar en ID, formulario, usuario, valores…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            aria-label="Búsqueda global"
          />
        </div>
        <button
          type="button"
          className={`relative rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            filterCount > 0
              ? "border-primary bg-primary/10 text-primary"
              : "border-line bg-surface text-slate-700 hover:border-slate-300"
          }`}
          onClick={onOpenFilters}
        >
          Filtros
          {filterCount > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
              {filterCount}
            </span>
          ) : null}
        </button>
      </div>
    </div>
  );
}
