import { useNavigate } from 'react-router-dom'
import { BookOpen, MoreVertical, Trash2, Edit3 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import StatusBadge from './StatusBadge'
import { StarDisplay } from './StarRating'
import { booksApi } from '../services/api'
import { useLang } from '../context/LangContext'

const COVER_COLORS = [
  'from-violet-900/60 to-purple-900/40',
  'from-blue-900/60 to-cyan-900/40',
  'from-emerald-900/60 to-teal-900/40',
  'from-rose-900/60 to-pink-900/40',
  'from-amber-900/60 to-orange-900/40',
  'from-slate-800/60 to-gray-900/40',
]

function hashColor(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return COVER_COLORS[Math.abs(hash) % COVER_COLORS.length]
}

export default function BookCard({ book, onDelete, onEdit }) {
  const navigate = useNavigate()
  const { t } = useLang()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleDelete(e) {
    e.stopPropagation()
    setMenuOpen(false)
    if (!confirm(t('bookCard.confirmRemove', { title: book.title }))) return
    try {
      await booksApi.delete(book.id)
      onDelete?.(book.id)
    } catch {
      alert(t('bookCard.failedDelete'))
    }
  }

  function handleEdit(e) {
    e.stopPropagation()
    setMenuOpen(false)
    onEdit?.(book)
  }

  const gradient = hashColor(book.title + book.author)
  const progress = book.readingProgress

  return (
    <div
      onClick={() => navigate(`/books/${book.id}`)}
      className="card group cursor-pointer hover:border-bg-hover hover:bg-bg-hover/30 transition-all duration-200 flex flex-col overflow-hidden animate-fade-in"
    >
      <div className={`relative h-44 bg-gradient-to-br ${gradient} flex-shrink-0 overflow-hidden`}>
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            <BookOpen size={32} className="text-white/20 mb-2" strokeWidth={1} />
            <p className="text-white/40 text-xs text-center font-medium leading-snug line-clamp-3">{book.title}</p>
          </div>
        )}
        <div ref={menuRef} className="absolute top-2 right-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1.5 rounded-lg bg-black/40 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <MoreVertical size={15} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 w-40 card shadow-xl z-20 overflow-hidden animate-slide-up">
              <button onClick={handleEdit} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-secondary hover:text-ink-primary hover:bg-bg-hover transition-colors">
                <Edit3 size={14} /> {t('bookCard.edit')}
              </button>
              <button onClick={handleDelete} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                <Trash2 size={14} /> {t('bookCard.remove')}
              </button>
            </div>
          )}
        </div>
        {book.status === 1 && progress != null && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/40">
            <div className="h-full bg-[#38bdf8] transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div>
          <h3 className="font-semibold text-ink-primary text-sm leading-snug line-clamp-2 mb-0.5">{book.title}</h3>
          <p className="text-ink-muted text-xs">{book.author}</p>
        </div>
        <div className="flex items-center justify-between mt-auto pt-2">
          <StatusBadge status={book.status} />
          {book.rating && <StarDisplay value={book.rating} />}
        </div>
        {book.genre && (
          <p className="text-xs text-ink-muted truncate">{book.genre}</p>
        )}
      </div>
    </div>
  )
}
