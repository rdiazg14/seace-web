import { describe, expect, it } from 'vitest'
import { armarMenuEntidades, buscarEntidades, cumpleEntidad, entidadDe, SIN_ENTIDAD } from './entidades'

const de = (...nombres: string[]) => nombres.map(entidad => entidadDe({ entidad }))
const MTPE = 'MINISTERIO DE TRABAJO Y PROMOCION DEL EMPLEO'

describe('entidad de un proceso', () => {
  it('une grafías que solo difieren en tildes, mayúsculas, signos o espacios', () => {
    const [a, b] = de(MTPE, '  Ministerio de Trabajo  y Promoción del Empleo. ')
    expect(a.id).toBe(b.id)
    expect(b.label).toBe('Ministerio de Trabajo y Promoción del Empleo.')
  })

  it('no une entidades distintas que comparten el comienzo', () => {
    const [a, b] = de('MINISTERIO PUBLICO - AMAZONAS', 'MINISTERIO PUBLICO - LA LIBERTAD')
    expect(a.id).not.toBe(b.id)
  })

  it('sin nombre publicado cae en «Sin entidad»', () => {
    expect(de('', '   ', ' - ').map(e => e.id)).toEqual([SIN_ENTIDAD, SIN_ENTIDAD, SIN_ENTIDAD])
    expect(entidadDe({ entidad: null as unknown as string }).label).toBe('Sin entidad')
  })

  it('sin selección pasan todas; con selección, solo la elegida', () => {
    const [a, b] = de('A', 'B')
    expect([a, b].map(e => cumpleEntidad(e, null))).toEqual([true, true])
    expect([a, b].map(e => cumpleEntidad(e, a))).toEqual([true, false])
  })
})

describe('menú de entidades', () => {
  it('de mayor a menor, alfabético en el empate y «Sin entidad» al final', () => {
    const menu = armarMenuEntidades(de('ZONA B', '', '', '', 'BANCO A', MTPE, MTPE))
    expect(menu.total).toBe(7)
    expect(menu.entidades.map(e => [e.label, e.n])).toEqual([
      [MTPE, 2], ['BANCO A', 1], ['ZONA B', 1], ['Sin entidad', 3],
    ])
  })

  it('la elegida sigue en el menú aunque quede en cero', () => {
    const [elegida] = de(MTPE)
    const menu = armarMenuEntidades(de('BANCO A'), elegida)
    expect(menu.total).toBe(1)
    expect(menu.entidades.map(e => [e.label, e.n])).toEqual([['BANCO A', 1], [MTPE, 0]])
  })

  it('la búsqueda exige todas las palabras, sin tildes y en cualquier orden', () => {
    const { entidades } = armarMenuEntidades(de(MTPE, 'MINISTERIO DE ENERGÍA Y MINAS', 'BANCO A', ''))
    const nombres = (b: string) => buscarEntidades(entidades, b).map(e => e.label)
    expect(nombres('empleo ministerio')).toEqual([MTPE])
    expect(nombres('energia')).toEqual(['MINISTERIO DE ENERGÍA Y MINAS'])
    expect(nombres('sin entidad')).toEqual(['Sin entidad'])
    expect(nombres('  ')).toHaveLength(4)
    expect(nombres('xyz')).toEqual([])
  })
})
