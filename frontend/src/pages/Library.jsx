import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, Plus, BookMarked, X } from 'lucide-react'
import { booksApi } from '../services/api'
import { useLang } from '../context/LangContext'
import BookCard from '../components/BookCard'
import Layout from '../components/Layout'

export default function Library() {
  const navigate = useNavigate()
  const { t } = useLang()
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('dateAdded')
  const [order, setOrder] = useState('desc')
  const [showFilters, setShowFilters] = useState(false)

  const STATUS_OPTIONS = [
    { value: '', label: t('status.all') },
    { value: '0', label: t('status.wantToRead') },
    { value: '1', label: t('status.reading') },
    { value: '2', label: t('status.finished') },
    { value: '3', label: t('status.abandoned') },
  ]

  const SORT_OPTIONS = [
    { value: 'dateAdded', label: t('sort.dateAdded') },
    { value: 'title',     label: t('sort.title') },
    { value: 'author',    label: t('sort.author') },
    { value: 'rating',    label: t('sort.rating') },
  ]

  const fetchBooks = useCallback(() => {
    setLoading(true)
    const params = { sort, order }
    if (search) params.search = search
    if (status !== '') params.status = status
    if (genre) params.genre = genre
    booksApi.getAll(params)
      .then(({ data }) => setBooks(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [search, status, genre, sort, order])

  useEffect(() => { fetchBooks() }, [fetchBooks])
  useEffect(() => {
    booksApi.getGenres().then(({ data }) => setGenres(data)).catch(() => {})
  }, [])

  function handleDelete(id) { setBooks((prev) => prev.filter((b) => b.id !== id)) }
  function handleEdit(book) { navigate(`/books/${book.id}/edit`) }

  const hasFilters = status !== '' || genre !== ''
  const bookCountLabel = `${books.length} ${books.length === 1 ? t('library.book') : t('library.books')}`

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink-primary">{t('library.title')}</h1>
            <p className="text-ink-muted text-sm mt-0.5">{bookCountLabel}</p>
          </div>
          <button onClick={() => navigate('/add')} className="btn-primary">
            <Plus size={16} /> {t('library.addBook')}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder={t('library.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-secondary">
                <X size={15} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`btn-secondary flex-shrink-0 ${showFilters || hasFilters ? 'border-accent text-accent' : ''}`}
          >
            <SlidersHorizontal size={15} />
            {t('library.filters')}
            {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
          </button>
        </div>

        {showFilters && (
          <div className="card p-5 animate-slide-up">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="section-label mb-2 block">{t('library.status')}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              {genres.length > 0 && (
                <div>
                  <label className="section-label mb-2 block">{t('library.genre')}</label>
                  <select value={genre} onChange={(e) => setGenre(e.target.value)} className="input-field">
                    <option value="">{t('library.allGenres')}</option>
                    {genres.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="section-label mb-2 block">{t('library.sortBy')}</label>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="section-label mb-2 block">{t('library.order')}</label>
                <select value={order} onChange={(e) => setOrder(e.target.value)} className="input-field">
                  <option value="desc">{t('library.newestFirst')}</option>
                  <option value="asc">{t('library.oldestFirst')}</option>
                </select>
              </div>
            </div>
            {hasFilters && (
              <button
                onClick={() => { setStatus(''); setGenre('') }}
                className="mt-4 text-xs text-accent hover:text-accent-hover flex items-center gap-1 transition-colors"
              >
                <X size={12} /> {t('library.clearFilters')}
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STATUS_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setStatus(o.value)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                status === o.value
                  ? 'bg-accent/15 text-accent border border-accent/30'
                  : 'text-ink-muted hover:text-ink-secondary hover:bg-bg-hover border border-transparent'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border-2 border-bg-border border-t-accent rounded-full animate-spin" />
          </div>
        ) : books.length === 0 ? (
          <div className="card p-12 text-center">
            <BookMarked size={36} className="text-bg-border mx-auto mb-3" strokeWidth={1} />
            <p className="text-ink-secondary font-medium mb-1">{t('library.empty.noBooks')}</p>
            <p className="text-ink-muted text-sm">
              {hasFilters || search ? t('library.empty.adjustFilters') : t('library.empty.addFirst')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onDelete={handleDelete} onEdit={handleEdit} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
