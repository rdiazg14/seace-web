import { useState } from 'react'
import { buscarEntidades, type Entidad, type MenuEntidades as Menu } from '../entidades'
import FilaMenu from './FilaMenu'

const numero = (n: number) => n.toLocaleString('es-PE')

/** Entidades a la vista antes de pedir «Ver todas». */
const INICIALES = 10

/**
 * Menú de entidades: quién convoca lo que está en curso. Va debajo del menú de
 * temas; en el teléfono se pliega y el botón dice qué entidad está elegida.
 */
export default function MenuEntidades({
  menu,
  seleccion,
  onSelect,
}: {
  menu: Menu
  seleccion: Entidad | null
  onSelect: (seleccion: Entidad | null) => void
}) {
  const [abierto, setAbierto] = useState(false)
  const [todas, setTodas] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  // Con pocas entidades no hay buscador: una búsqueda previa no debe esconder nada.
  const conBuscador = menu.entidades.length > INICIALES
  const buscando = conBuscador && busqueda.trim() !== ''
  const encontradas = buscando ? buscarEntidades(menu.entidades, busqueda) : menu.entidades
  const recortable = !buscando && conBuscador
  // La elegida queda a la vista aunque esté más abajo del recorte.
  const visibles = recortable && !todas
    ? encontradas.filter((e, i) => i < INICIALES || e.id === seleccion?.id)
    : encontradas

  // En el teléfono el menú se pliega al elegir, para dejar la lista a la vista.
  const elegir = (nueva: Entidad | null) => {
    setAbierto(false)
    onSelect(nueva)
  }

  return (
    <nav
      aria-label="Entidades en curso"
      className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] lg:min-h-0 lg:overflow-y-auto"
    >
      <button
        type="button"
        onClick={() => setAbierto(v => !v)}
        aria-expanded={abierto}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-[var(--text-secondary)] lg:hidden"
      >
        <span className="min-w-0">
          Entidades
          {seleccion
            ? <span className="ml-1.5 break-words text-teal-700 dark:text-teal-300">· {seleccion.label}</span>
            : <span className="ml-1.5 font-normal">· {numero(menu.entidades.length)} con procesos en curso</span>}
        </span>
        <span aria-hidden className="text-slate-400">{abierto ? '▴' : '▾'}</span>
      </button>

      <div className={`${abierto ? 'block' : 'hidden'} space-y-1 p-2 pt-0 lg:block lg:pt-2`}>
        <p className="hidden px-2 pb-1 text-[11px] text-[var(--text-secondary)] lg:block">
          Entidades en curso
        </p>
        {conBuscador && (
          <input
            type="search"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            aria-label="Buscar entidad"
            placeholder="Buscar entidad"
            className="w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
          />
        )}
        {!buscando && (
          <FilaMenu
            activo={!seleccion}
            nivel="linea"
            label="Todas"
            n={menu.total}
            onClick={() => elegir(null)}
          />
        )}
        {visibles.length === 0 && (
          <p className="px-2 py-1 text-xs text-[var(--text-secondary)]">
            {buscando ? 'Ninguna entidad en curso con ese nombre.' : 'Sin procesos en curso.'}
          </p>
        )}
        <ul className="grid gap-x-3 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-1">
          {visibles.map(e => (
            <li key={e.id} className="min-w-0">
              <FilaMenu
                activo={seleccion?.id === e.id}
                nivel="subtema"
                label={e.label}
                n={e.n}
                // Un toque elige; otro sobre la elegida la quita.
                onClick={() => elegir(seleccion?.id === e.id ? null : { id: e.id, label: e.label })}
              />
            </li>
          ))}
        </ul>
        {recortable && (
          <button
            type="button"
            onClick={() => setTodas(v => !v)}
            aria-expanded={todas}
            className="px-2 py-1 text-[11px] text-[var(--text-secondary)] underline underline-offset-2 hover:text-teal-600"
          >
            {todas ? 'Ver menos' : `Ver todas (${numero(menu.entidades.length)})`}
          </button>
        )}
      </div>
    </nav>
  )
}
