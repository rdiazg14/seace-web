import {
  estadoActualizacion,
  estadoIngesta,
} from '../lib/format'
import { NIVELES } from '../features/rutadia/model'
import { useRutaDia, TAM_PAGINA_OPCIONES } from '../features/rutadia/useRutaDia'
import Kpi from '../features/rutadia/components/Kpi'
import Paginador from '../features/rutadia/components/Paginador'
import MenuTemas from '../features/rutadia/components/MenuTemas'
import MenuEntidades from '../features/rutadia/components/MenuEntidades'
import { Chip, EmptyState, ErrorBox, Skeleton } from '../components/ui'
import OportunidadCard from '../components/OportunidadCard'
import ContratoDetallePanel from '../components/ContratoDetallePanel'

export default function RutaDia() {
  const {
    loading,
    error,
    recargar,
    ocultosError,
    reintentarOcultos,
    accionOcultosError,
    pipelineError,
    pipelineCargando,
    reintentarPipeline,
    universoIncompleto,
    analisisIncompleto,
    convocatorias,
    convocatoriasError,
    nivel,
    setNivel,
    tema,
    setTema,
    menuTemas,
    entidad,
    setEntidad,
    menuEntidades,
    cierre,
    setCierre,
    convocatoria,
    setConvocatoria,
    conteoConvocatorias,
    estadoOtras,
    setEstadoOtras,
    tamPagina,
    setTamPagina,
    ocultos,
    mostrarOcultos,
    setMostrarOcultos,
    filtrosAbiertos,
    setFiltrosAbiertos,
    filtrosActivos,
    actualizado,
    ingesta,
    detalleOportunidad,
    setDetalleId,
    postulablesVisibles,
    ocultosList,
    otras,
    pagPost,
    setPaginaPost,
    totalPagPost,
    postPaginados,
    pagOtras,
    setPaginaOtras,
    totalPagOtras,
    otrasPaginados,
    kpis,
    resetPaginas,
    ocultar,
    restaurar,
  } = useRutaDia()

  const headerAct = estadoActualizacion(actualizado)
  const headerIng = estadoIngesta(ingesta)
  const toneCls = (tone: string) =>
    tone === 'stale'
      ? 'text-xs text-red-600 dark:text-red-400'
      : tone === 'warn'
        ? 'text-xs text-amber-600 dark:text-amber-400'
        : 'text-xs text-slate-400'

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-4 text-[var(--text-primary)]">
      <header>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl text-[var(--text-primary)] sm:text-2xl">Diario</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Oportunidades ENERTRONIC · score con análisis cuando hay TDR
            </p>
          </div>
          {pipelineError ? (
            <p className={`${toneCls('warn')} text-right`}>
              No pudimos leer la última actualización.{' '}
              <button type="button" onClick={reintentarPipeline} className="font-medium underline">
                Reintentar
              </button>
            </p>
          ) : pipelineCargando ? (
            // Mismo alto que las dos líneas definitivas: no aparece "sin dato" en rojo ni salta la cabecera.
            <div className="space-y-1.5" aria-busy="true">
              <Skeleton className="ml-auto h-3 w-44" />
              <Skeleton className="ml-auto h-3 w-36" />
            </div>
          ) : (
            <div className="space-y-0.5 text-right">
              <p className={toneCls(headerIng.tone)}>{headerIng.texto}</p>
              <p className={toneCls(headerAct.tone)}>{headerAct.texto}</p>
            </div>
          )}
        </div>
      </header>

      {error && <ErrorBox retry={recargar}>{error}</ErrorBox>}
      {ocultosError && (
        <ErrorBox retry={reintentarOcultos}>
          No pudimos cargar tus proyectos ocultos; la lista puede incluir algunos que ya ocultaste.
        </ErrorBox>
      )}
      {accionOcultosError && <ErrorBox>{accionOcultosError}</ErrorBox>}
      {universoIncompleto && (
        <ErrorBox retry={recargar}>
          Lista incompleta: se cargaron {universoIncompleto.cargados.toLocaleString('es-PE')}
          {universoIncompleto.total != null && ` de ${universoIncompleto.total.toLocaleString('es-PE')}`} contratos.
          El ranking y los totales no incluyen el resto.
        </ErrorBox>
      )}
      {analisisIncompleto && (
        <ErrorBox retry={recargar}>
          No se cargaron todos los análisis; algunos puntajes usan la estimación sin TDR.
        </ErrorBox>
      )}
      {convocatoriasError && (
        <ErrorBox retry={recargar}>
          No se cargó el historial de convocatorias; las tarjetas no indican si un proceso es una reconvocatoria.
        </ErrorBox>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Kpi label="Nuevos hoy" value={kpis.nuevosHoy} hint="postulables publicados hoy" />
          <Kpi label="Cierran hoy" value={kpis.cierranHoy} hint="hasta medianoche Lima" warn={kpis.cierranHoy > 0} />
          <Kpi label="Cierran mañana" value={kpis.cierranManana} hint="vigentes" warn={kpis.cierranManana > 0} />
          <Kpi label="Cierran esta semana" value={kpis.cierranSemana} hint="días 2–7" />
          <Kpi label="Consultas abiertas" value={kpis.consultasAbiertas} hint="ventana para enviar consultas" warn={kpis.consultasAbiertas > 0} />
          <Kpi
            label="Vigentes núcleo"
            value={kpis.nucleo}
            hint={`IA ${kpis.nucleoIa} · Cloud ${kpis.nucleoCloud} · Dev ${kpis.nucleoDev}${kpis.nucleoTel ? ` · Tel ${kpis.nucleoTel}` : ''}`}
          />
        </div>
      )}

      <div className="space-y-6 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
        {loading ? (
          <Skeleton className="hidden h-64 lg:block" />
        ) : (
          // Fijos en pantallas anchas: se reparten el alto y cada uno se desplaza por dentro.
          <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)]">
            <MenuTemas
              menu={menuTemas}
              seleccion={tema}
              onSelect={(seleccion) => { setTema(seleccion); resetPaginas() }}
            />
            <MenuEntidades
              menu={menuEntidades}
              seleccion={entidad}
              onSelect={(seleccion) => { setEntidad(seleccion); resetPaginas() }}
            />
          </div>
        )}

        <div className="min-w-0 space-y-6">
          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-medium text-slate-800 dark:text-slate-200">Postulables</h2>
              <p className="text-[11px] text-slate-500">
                Procesos en curso: ya se cotiza o ya empezó su cronograma (consultas). Ordenados por vencimiento
                (lo que cierra antes va primero).{' '}
                {postulablesVisibles.length.toLocaleString('es-PE')} en vista.
              </p>
            </div>

            {/* Siempre a la vista: es el atajo a los procesos con menos competencia. */}
            {!loading && !convocatoriasError && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por convocatoria">
                <span className="text-[11px] text-slate-500">Convocatoria</span>
                {([
                  ['reconvocadas', 'Reconvocados', conteoConvocatorias.reconvocadas, 'accent', '2.ª convocatoria o posterior del mismo requerimiento'],
                  ['desierto_previo', 'Con desierto previo', conteoConvocatorias.desiertoPrevio, 'ok', 'Alguna convocatoria anterior quedó desierta'],
                ] as const).map(([id, label, n, tone, ayuda]) => (
                  <span key={id} title={ayuda}>
                    <Chip
                      active={convocatoria === id}
                      tone={tone}
                      onClick={() => { setConvocatoria(x => x === id ? 'todas' : id); resetPaginas() }}
                    >
                      ↻ {label} · {n.toLocaleString('es-PE')}
                    </Chip>
                  </span>
                ))}
                {convocatoria !== 'todas' && (
                  <button
                    type="button"
                    onClick={() => { setConvocatoria('todas'); resetPaginas() }}
                    className="text-[11px] text-slate-500 underline underline-offset-2 hover:text-teal-600"
                  >
                    Ver todas
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setFiltrosAbiertos(v => !v)}
                aria-expanded={filtrosAbiertos}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <span className="flex items-center gap-1.5">
                  Filtros
                  {filtrosActivos > 0 && (
                    <span className="rounded-full bg-teal-500 px-1.5 py-0.5 text-[10px] font-medium leading-none text-white">
                      {filtrosActivos}
                    </span>
                  )}
                </span>
                <span aria-hidden className="text-slate-400">{filtrosAbiertos ? '▴' : '▾'}</span>
              </button>

              {filtrosAbiertos && (
                <div className="space-y-2">
                  <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1">
                    <Chip active={nivel === null} onClick={() => { setNivel(null); resetPaginas() }}>Todos los niveles</Chip>
                    {NIVELES.map(n => (
                      <Chip
                        key={n.id}
                        active={nivel === n.id}
                        tone={n.id === 'nucleo' ? 'ok' : n.id === 'marginal' ? 'muted' : 'accent'}
                        onClick={() => { setNivel(x => x === n.id ? null : n.id); resetPaginas() }}
                      >
                        {n.stars} {n.label}
                      </Chip>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {([
                      ['todos', 'Cierre: todos'],
                      ['hoy', 'Cierran hoy'],
                      ['semana', 'Esta semana'],
                      ['mes', 'Este mes'],
                    ] as const).map(([id, label]) => (
                      <Chip key={id} active={cierre === id} onClick={() => { setCierre(id); resetPaginas() }} tone={id === 'hoy' ? 'warn' : 'neutral'}>
                        {label}
                      </Chip>
                    ))}
                    <span className="ml-1 inline-flex items-center gap-1.5 border-l border-slate-200 pl-2 dark:border-slate-700">
                      <span className="text-[11px] text-slate-500">Por página</span>
                      <select
                        value={tamPagina}
                        onChange={e => { setTamPagina(Number(e.target.value)); resetPaginas() }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        {TAM_PAGINA_OPCIONES.map(n => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {loading ? (
              <Skeleton className="h-40" />
            ) : postPaginados.length === 0 ? (
              <EmptyState
                title="Sin postulables con esos filtros"
                hint={convocatoria !== 'todas'
                  ? 'Ningún proceso en curso es una reconvocatoria con esos filtros. Usa «Ver todas» para quitar el de convocatoria.'
                  : entidad
                    ? 'Ningún proceso en curso de esa entidad con esos filtros. Elige «Todas» en Entidades para verlas todas.'
                  : tema.linea
                    ? 'Ningún proceso en curso de ese tema con esos filtros. Elige «Todos» en Temas para verlos todos.'
                    : 'Los filtros navegan; no borran el resto.'}
              />
            ) : (
              <div className="space-y-2">
                {postPaginados.map((o, i) => (
                  <OportunidadCard
                    key={o.contrato.id}
                    o={o}
                    rank={(pagPost - 1) * tamPagina + i + 1}
                    compact={tamPagina > 50}
                    convocatorias={convocatorias.get(o.contrato.id)}
                    onOpenDetalle={() => setDetalleId(o.contrato.id)}
                  />
                ))}
                <Paginador
                  pagina={pagPost}
                  total={totalPagPost}
                  count={postulablesVisibles.length}
                  onChange={setPaginaPost}
                />
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-medium text-slate-800 dark:text-slate-200">Otras etapas</h2>
              <p className="text-[11px] text-slate-500">
                Por abrir (ninguna etapa ha empezado), en evaluación o vencidos. No son postulables.{' '}
                {otras.length.toLocaleString('es-PE')} en vista.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Chip active={estadoOtras === 'cerrados'} tone="warn" onClick={() => { setEstadoOtras('cerrados'); resetPaginas() }}>
                En evaluación / cerrados
              </Chip>
              <Chip active={estadoOtras === 'por_abrir'} tone="accent" onClick={() => { setEstadoOtras('por_abrir'); resetPaginas() }}>
                Por abrir
              </Chip>
            </div>

            {loading ? (
              <Skeleton className="h-40" />
            ) : otrasPaginados.length === 0 ? (
              <EmptyState title="Nada en otras etapas" hint="No hay contratos por abrir, en evaluación ni vencidos." />
            ) : (
              <div className="space-y-2">
                {otrasPaginados.map((o, i) => (
                  <OportunidadCard
                    key={o.contrato.id}
                    o={o}
                    rank={(pagOtras - 1) * tamPagina + i + 1}
                    compact={tamPagina > 50}
                    convocatorias={convocatorias.get(o.contrato.id)}
                    onOpenDetalle={() => setDetalleId(o.contrato.id)}
                  />
                ))}
                <Paginador
                  pagina={pagOtras}
                  total={totalPagOtras}
                  count={otras.length}
                  onChange={setPaginaOtras}
                />
              </div>
            )}
          </section>

          {ocultosList.length > 0 && (
            <section className="space-y-3">
              <button
                type="button"
                onClick={() => setMostrarOcultos(v => !v)}
                className="text-sm font-medium text-slate-600 hover:text-teal-600 dark:text-slate-300"
              >
                {mostrarOcultos ? '▾' : '▸'} Ocultos ({ocultosList.length})
              </button>
              {mostrarOcultos && (
                <div className="space-y-2">
                  {ocultosList.map((o, i) => (
                    <OportunidadCard
                      key={o.contrato.id}
                      o={o}
                      rank={i + 1}
                      oculto
                      onRestore={() => void restaurar(o.contrato.id)}
                      convocatorias={convocatorias.get(o.contrato.id)}
                      onOpenDetalle={() => setDetalleId(o.contrato.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      <p className="pb-6 text-[11px] text-slate-400">
        Con análisis: rubro 28 + califica 18 + margen% 18 + modalidad/pago 8+8 + plazo/riesgo 5+5 + vigencia/urgencia 10+10;
        si no califica técnicamente → techo 35 (sigue en lista). Sin análisis: heurística rubro 50 + vigencia 25 + urgencia 15 + señales 10.
        En ambos casos: +5 si la convocatoria anterior quedó desierta, +10 si fueron dos o más.
      </p>

      {detalleOportunidad && (
        <ContratoDetallePanel
          contrato={detalleOportunidad.contrato}
          oculto={ocultos.has(detalleOportunidad.contrato.id)}
          convocatorias={convocatorias.get(detalleOportunidad.contrato.id)}
          onToggleOculto={(ocultoNuevo) => {
            const id = detalleOportunidad.contrato.id
            if (ocultoNuevo) void ocultar(id)
            else void restaurar(id)
          }}
          onClose={() => setDetalleId(null)}
        />
      )}
    </div>
  )
}
