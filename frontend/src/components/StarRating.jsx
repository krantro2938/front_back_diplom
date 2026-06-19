import { useState } from 'react'
import { Star } from 'lucide-react'

export function StarRating({ value, onChange, readonly = false }) {
  const [hovered, setHovered] = useState(0)
  const active = hovered || value || 0

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(n === value ? null : n)}
          onMouseEnter={() => !readonly && setHovered(n)}
          onMouseLeave={() => !readonly && setHovered(0)}
          className={`transition-all duration-100 ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
        >
          <Star
            size={readonly ? 14 : 18}
            className={n <= active ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-bg-border'}
            strokeWidth={1.5}
          />
        </button>
      ))}
      {!readonly && value && (
        <span className="text-xs text-ink-muted ml-1">{value}/5</span>
      )}
    </div>
  )
}

export function StarDisplay({ value }) {
  return <StarRating value={value} readonly />
}
