/** Fila de los menús laterales del Diario: nombre, conteo y estado elegido. */
export default function FilaMenu({
  activo,
  nivel,
  label,
  n,
  onClick,
}: {
  activo: boolean
  nivel: 'linea' | 'subtema'
  label: string
  n: number
  onClick: () => void
}) {
  const base = 'flex w-full items-baseline justify-between gap-2 rounded-md px-2 text-left transition-colors'
  const tamano = nivel === 'linea' ? 'py-1.5 text-[13px]' : 'py-1 text-xs'
  const tono = activo
    ? 'bg-teal-500/15 font-medium text-teal-700 dark:text-teal-300'
    : nivel === 'linea'
      ? 'text-[var(--text-primary)] hover:bg-slate-500/10'
      : 'text-[var(--text-secondary)] hover:bg-slate-500/10 hover:text-[var(--text-primary)]'
  return (
    <button type="button" onClick={onClick} aria-pressed={activo} className={`${base} ${tamano} ${tono}`}>
      <span className="min-w-0 break-words">{label}</span>
      <span className="shrink-0 text-[11px] tabular-nums opacity-70">{n.toLocaleString('es-PE')}</span>
    </button>
  )
}
