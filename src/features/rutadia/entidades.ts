/**
 * Menú de entidades del Diario: quién convoca lo que está en curso.
 *
 * Se arma con los procesos en curso, igual que el menú de temas: una entidad
 * sin procesos no aparece. La entidad es la publicada por el SEACE; solo se
 * unen las grafías que difieren en tildes, mayúsculas, signos o espacios.
 */
import type { Contrato } from '../../types'
import { normalizarTexto } from './temas'

/** Procesos sin entidad publicada. */
export const SIN_ENTIDAD = '_sin_entidad'
const ETIQUETA_SIN_ENTIDAD = 'Sin entidad'

/** `id` es la clave de agrupación y filtro; `label`, el nombre publicado. */
export interface Entidad {
  id: string
  label: string
}

export function entidadDe(contrato: Pick<Contrato, 'entidad'>): Entidad {
  const label = (contrato.entidad ?? '').replace(/\s+/g, ' ').trim()
  const id = normalizarTexto(label)
  return id ? { id, label } : { id: SIN_ENTIDAD, label: ETIQUETA_SIN_ENTIDAD }
}

export function cumpleEntidad(entidad: Entidad, seleccion: Entidad | null): boolean {
  return !seleccion || entidad.id === seleccion.id
}

export interface EntradaEntidad extends Entidad {
  n: number
}

export interface MenuEntidades {
  total: number
  entidades: EntradaEntidad[]
}

/**
 * Entidades con al menos un proceso, de mayor a menor. La elegida se conserva
 * aunque quede en cero, para que siempre se pueda quitar.
 */
export function armarMenuEntidades(entidades: Iterable<Entidad>, seleccion: Entidad | null = null): MenuEntidades {
  const porId = new Map<string, EntradaEntidad>()
  let total = 0
  for (const e of entidades) {
    total += 1
    const previa = porId.get(e.id)
    if (previa) previa.n += 1
    else porId.set(e.id, { ...e, n: 1 })
  }
  if (seleccion && !porId.has(seleccion.id)) porId.set(seleccion.id, { ...seleccion, n: 0 })
  const orden = [...porId.values()].sort((a, b) =>
    Number(a.id === SIN_ENTIDAD) - Number(b.id === SIN_ENTIDAD)
    || b.n - a.n
    || a.label.localeCompare(b.label, 'es'))
  return { total, entidades: orden }
}

/** Todas las palabras buscadas deben estar en el nombre, en cualquier orden. */
export function buscarEntidades(entidades: EntradaEntidad[], busqueda: string): EntradaEntidad[] {
  const palabras = normalizarTexto(busqueda).split(' ').filter(Boolean)
  if (palabras.length === 0) return entidades
  return entidades.filter(e => {
    const nombre = normalizarTexto(e.label)
    return palabras.every(p => nombre.includes(p))
  })
}
