import { useLang } from '../context/LangContext'

const STATUS_STYLE = {
  0: 'text-[#818cf8] bg-[#818cf8]/10 border-[#818cf8]/25',
  1: 'text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/25',
  2: 'text-[#34d399] bg-[#34d399]/10 border-[#34d399]/25',
  3: 'text-[#f87171] bg-[#f87171]/10 border-[#f87171]/25',
}

const STATUS_KEY = {
  0: 'status.wantToRead',
  1: 'status.reading',
  2: 'status.finished',
  3: 'status.abandoned',
}

export default function StatusBadge({ status, size = 'sm' }) {
  const { t } = useLang()
  const style = STATUS_STYLE[status] ?? STATUS_STYLE[0]
  const sizeClass = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border font-medium ${style} ${sizeClass}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {t(STATUS_KEY[status] ?? STATUS_KEY[0])}
    </span>
  )
}
