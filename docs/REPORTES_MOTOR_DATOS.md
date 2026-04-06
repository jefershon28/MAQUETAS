# Motor de reportes y análisis dinámico (formularios ERP)

Documento de arquitectura y producto para el módulo **Reportes** de la maqueta React. Complementa la implementación en `src/modules/reports/`.

## 1. Layout de pantalla

- **Cabecera (`ReportsHeader`)**: título, subtítulo, búsqueda global, botón **Filtros** (badge con número de filtros activos), **Columnas**, **Crear reporte personalizado**, **+ Nuevo registro**.
- **Barra de contexto**: selector **Formulario (contexto)** (`Todos` o una plantilla publicada), conmutador **Tabla / Resumen**.
- **Columna izquierda**: **Variables del formulario** — lista de campos reportables (excluye `heading`) con id técnico; clic sugiere añadir fila de filtro (abre drawer).
- **Área principal**: tabla dinámica paginada o vista resumen (tabla + barras).

Modales / drawer:

- **Filtros** (drawer derecha): filtros base (estado registro, creador, rango fechas) + filtros dinámicos por campo (operadores según tipo de campo).
- **Columnas**: visibilidad de columnas base (ID, formulario, fecha, usuario) y de cada campo del formulario seleccionado.
- **Constructor de reportes**: agrupación, métrica (COUNT / SUM / AVG), guardar definición en `localStorage`.
- **Asistente nuevo registro**: 3 pasos (elegir plantilla → llenar `RecordFormFields` → confirmar guardado vía `mockApi.saveRecord`).

## 2. Componentes UI

| Componente | Responsabilidad |
|------------|-----------------|
| `ReportsPage` | Estado global del módulo, pipeline de filtrado, orquestación |
| `ReportsHeader` | Búsqueda y CTAs |
| `ReportsVariablePanel` | Inventario de variables (campos) del template activo |
| `ReportsFiltersDrawer` | Filtros base + dinámicos adaptativos |
| `ReportsDataTable` | Tabla horizontal con scroll, paginación cliente (30 filas) |
| `ReportsColumnPickerModal` | Pickers de columnas |
| `ReportsSummaryView` | Tabla agregada + barras proporcionales a `count` por grupo |
| `ReportBuilderModal` | Report builder + persistencia de definiciones |
| `NewReportWizardModal` | Flujo de captura desde reportes |

Utilidades: `reportEngine.ts` (filtros, búsqueda, agregación), `reportsTypes.ts`, `reportsPersistence.ts`.

## 3. Flujo de usuario

1. **Explorar**: elige formulario o «Todos» → ve tabla con columnas base (+ dinámicas si hay formulario).
2. **Refinar**: búsqueda global (texto en id, nombre plantilla, usuario, valores); abre **Filtros** para condiciones estructuradas.
3. **Personalizar columnas**: **Columnas** → checkboxes.
4. **Analizar**: **Crear reporte personalizado** → agrupar por + métrica → **Aplicar** → vista **Resumen** (tabla + barras).
5. **Guardar plantilla de informe**: nombre + **Guardar** en el constructor (lista por formulario).
6. **Nuevo dato**: **+ Nuevo registro** → asistente → guarda borrador y refresca bundle.

## 4. Lógica funcional

- **Dataset fuente**: `bundle.records` filtrados a plantillas **publicadas** (`applyBaseFilters`).
- **Ámbito por plantilla**: `base.templateId` sincronizado con el selector principal; vacío = todas las publicadas.
- **Búsqueda**: `recordMatchesSearch` — coincidencia insensible a mayúsculas en metadatos y en todos los valores del mapa dinámico.
- **Filtros dinámicos**: solo aplican si hay formulario seleccionado y al menos un filtro; operadores por tipo (`opsForFieldType`).
- **Agregación**: `aggregateRecords` agrupa por valor de un `fieldId` en `values`; métricas COUNT siempre; SUM/AVG sobre campos `number` parseables.

## 5. Sistema de variables

- Cada **plantilla** define `fields[]` (`FieldDef`: `id`, `label`, `type`, opciones, etc.).
- Los **registros** almacenan `values: Record<string, string>` alineado a esos ids.
- El panel de variables lista `reportableFields` (excluye `heading`) para descubrimiento y uso en filtros/columnas/agrupación.
- No hay columnas fijas en datos: la UI **deriva** columnas del template activo.

## 6. Constructor de reportes

- Entradas: `groupByFieldId`, `metric` (`count` | `sum` | `avg` + `fieldId`).
- Salida: misma población filtrada que la tabla, proyectada a filas agregadas.
- **Definición guardada** (`SavedReportDefinition`): id, nombre, `templateId`, filtros (reservado), `groupByFieldId`, `metric`, `visibleFieldIds` — persistencia local (`erp_report_definitions_v1`).
- Carga rápida desde lista filtrada por `templateId` actual.

## 7. Recomendaciones de backend / datos

- **Almacenamiento flexible**: tabla `form_records` con `template_id`, `values` JSON/JSONB (o EAV indexada por `(template_id, field_id, value)` para búsquedas).
- **Índices**: GIN sobre JSONB (PostgreSQL), o columnas generadas para campos frecuentemente filtrados.
- **Consultas agregadas**: ejecutar en SQL/OLAP (`GROUP BY` sobre clave extraída de JSON) para volúmenes grandes; el front solo envía spec de informe (filtros + group + metric).
- **Versionado**: `template_version` en registro para compatibilidad al cambiar diseños.
- **Permisos**: filtrar por tenant, obra, rol; límites de paginación y exportación asíncrona (CSV/Parquet) para BI real.
- **Separación**: servicio de **ingesta** (ejecución) vs servicio de **consulta** (reportes con réplicas de lectura).

## 8. Escalabilidad y siguientes pasos

- **Frontend**: virtualizar filas (`react-window`) cuando `N > 1000`; debounce de búsqueda ya parcial vía `useDeferredValue`.
- **Gráficos**: librería (Recharts, ECharts) con series desde mismas agregaciones.
- **Export**: CSV dinámico con cabeceras según columnas visibles.
- **Filtros guardados** en definición completa (hoy el guardado no reaplica filtros al cargar — extensión natural).

---

Implementación de referencia: `src/modules/reports/`.

**Dataset**: el seed del bundle (`erp_formularios_v8` en `repository.ts`) incluye muchos registros por formulario publicado (control de entrega, inspección SSOMA, bitácora de equipos, registro de cuadrilla) para probar filtros, búsqueda, «Todos» y agregaciones.
