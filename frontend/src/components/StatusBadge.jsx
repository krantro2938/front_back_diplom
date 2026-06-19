const STATUS_CONFIG = {
  0: { label: 'Want to Read', color: 'text-[#818cf8] bg-[#818cf8]/10 border-[#818cf8]/25' },
  1: { label: 'Reading',      color: 'text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/25' },
  2: { label: 'Finished',     color: 'text-[#34d399] bg-[#34d399]/10 border-[#34d399]/25' },
  3: { label: 'Abandoned',    color: 'text-[#f87171] bg-[#f87171]/10 border-[#f87171]/25' },
}

export default function StatusBadge({ status, size = 'sm' }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG[0]
  const sizeClass = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border font-medium ${cfg.color} ${sizeClass}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {cfg.label}
    </span>
  )
}
