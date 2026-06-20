import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Edit3, Trash2, BookOpen, Calendar, Hash, Tag, FileText, BookMarked, PlayCircle, CheckCircle2, XCircle, RotateCcw, RefreshCw, Loader2 } from 'lucide-react'
import { booksApi } from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { StarDisplay, StarRating } from '../components/StarRating'
import Layout from '../components/Layout'
import { useLang } from '../context/LangContext'

function DetailRow({ label, icon: Icon, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-3 border-b border-bg-border last:border-0">
      <Icon size={14} className="text-ink-muted mt-0.5 flex-shrink-0" strokeWidth={1.75} />
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mb-0.5">{label}</p>
        <p className="text-sm text-ink-secondary">{value}</p>
      </div>
    </div>
  )
}

function formatDate(val) {
  if (!val) return null
  return new Date(val).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function BookDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useLang()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [pageInput, setPageInput] = useState('')
  const [pageEditing, setPageEditing] = useState(false)

  useEffect(() => {
    booksApi.getOne(id)
      .then(({ data }) => { setBook(data); setPageInput(data.currentPage ?? '') })
      .catch(() => navigate('/library'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  async function handleDelete() {
    if (!confirm(t('bookDetail.confirmRemove', { title: book.title }))) return
    try {
      await booksApi.delete(id)
      navigate('/library')
    } catch {
      alert(t('bookDetail.failedDelete'))
    }
  }

  async function quickUpdate(patch, label) {
    setActionLoading(label)
    try {
      const payload = {
        title: book.title, author: book.author, isbn: book.isbn,
        genre: book.genre, coverUrl: book.coverUrl, description: book.description,
        status: book.status, rating: book.rating, notes: book.notes,
        pageCount: book.pageCount, currentPage: book.currentPage,
        dateStarted: book.dateStarted, dateFinished: book.dateFinished,
        ...patch,
      }
      const { data } = await booksApi.update(id, payload)
      setBook(data)
      setPageInput(data.currentPage ?? '')
    } catch {
      alert(t('bookDetail.failedUpdate'))
    } finally {
      setActionLoading(null)
    }
  }

  async function handlePageSave() {
    const p = parseInt(pageInput)
    if (isNaN(p) || p < 0) return setPageEditing(false)
    setPageEditing(false)
    await quickUpdate({ currentPage: p }, 'page')
  }

  function renderQuickActions() {
    const s = book.status
    const busy = (lbl) => actionLoading === lbl
    const today = new Date().toISOString().split('T')[0]

    if (s === 0) return (
      <div className="card p-5 space-y-3">
        <p className="section-label">{t('bookDetail.quickActions')}</p>
        <button
          onClick={() => quickUpdate({ status: 1, dateStarted: today }, 'start')}
          disabled={!!actionLoading}
          className="btn-primary w-full"
        >
          {busy('start') ? <Loader2 size={15} className="animate-spin" /> : <PlayCircle size={15} />}
          {t('bookDetail.startReading')}
        </button>
      </div>
    )

    if (s === 1) return (
      <div className="card p-5 space-y-3">
        <p className="section-label">{t('bookDetail.quickActions')}</p>
        <button
          onClick={() => quickUpdate({ status: 2, dateFinished: today, currentPage: book.pageCount ?? book.currentPage }, 'finish')}
          disabled={!!actionLoading}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2
                     bg-[#34d399]/10 border border-[#34d399]/25 text-[#34d399]
                     hover:bg-[#34d399]/20 transition-all duration-150 disabled:opacity-40"
        >
          {busy('finish') ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
          {t('bookDetail.markFinished')}
        </button>
        <button
          onClick={() => quickUpdate({ status: 3 }, 'abandon')}
          disabled={!!actionLoading}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2
                     bg-[#f87171]/8 border border-[#f87171]/20 text-[#f87171]
                     hover:bg-[#f87171]/15 transition-all duration-150 disabled:opacity-40"
        >
          {busy('abandon') ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}
          {t('bookDetail.abandon')}
        </button>
      </div>
    )

    if (s === 2) return (
      <div className="card p-5 space-y-3">
        <p className="section-label">{t('bookDetail.quickActions')}</p>
        {!book.rating && (
          <div>
            <p className="text-xs text-ink-muted mb-2">{t('bookDetail.rateThis')}</p>
            <StarRating value={book.rating} onChange={(v) => quickUpdate({ rating: v }, 'rate')} />
          </div>
        )}
        <button
          onClick={() => quickUpdate({ status: 1, dateStarted: today, dateFinished: null, currentPage: 0 }, 'reread')}
          disabled={!!actionLoading}
          className="btn-secondary w-full"
        >
          {busy('reread') ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          {t('bookDetail.readAgain')}
        </button>
      </div>
    )

    if (s === 3) return (
      <div className="card p-5 space-y-3">
        <p className="section-label">{t('bookDetail.quickActions')}</p>
        <button
          onClick={() => quickUpdate({ status: 1, dateStarted: book.dateStarted ?? today }, 'resume')}
          disabled={!!actionLoading}
          className="btn-primary w-full"
        >
          {busy('resume') ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />}
          {t('bookDetail.resumeReading')}
        </button>
        <button
          onClick={() => quickUpdate({ status: 0 }, 'wishlist')}
          disabled={!!actionLoading}
          className="btn-secondary w-full"
        >
          {t('bookDetail.moveToWishlist')}
        </button>
      </div>
    )

    return null
  }

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-bg-border border-t-accent rounded-full animate-spin" />
      </div>
    </Layout>
  )

  if (!book) return null

  const progress = book.readingProgress

  return (
    <Layout>
      <div className="animate-fade-in">
        <button onClick={() => navigate('/library')} className="btn-ghost mb-6 -ml-2">
          <ArrowLeft size={16} /> {t('bookDetail.back')}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-5">
            <div className="card overflow-hidden">
              <div className="aspect-[2/3] bg-bg-hover flex items-center justify-center relative">
                {book.coverUrl ? (
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      e.currentTarget.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div className={`absolute inset-0 flex items-center justify-center ${book.coverUrl ? 'hidden' : 'flex'}`}>
                  <BookMarked size={48} className="text-bg-border" strokeWidth={0.75} />
                </div>
              </div>
            </div>

            {renderQuickActions()}

            <div className="space-y-2">
              <button onClick={() => navigate(`/books/${id}/edit`)} className="btn-secondary w-full">
                <Edit3 size={15} /> {t('bookDetail.edit')}
              </button>
              <button onClick={handleDelete} className="btn-danger w-full">
                <Trash2 size={15} /> {t('bookDetail.remove')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-3xl font-semibold text-ink-primary leading-tight">{book.title}</h1>
              </div>
              <p className="text-lg text-ink-secondary mb-4">{book.author}</p>
              <div className="flex items-center gap-3 flex-wrap">
                <StatusBadge status={book.status} size="md" />
                {book.rating && <StarDisplay value={book.rating} />}
                {book.genre && (
                  <span className="text-xs px-3 py-1 rounded-lg bg-bg-card border border-bg-border text-ink-muted">
                    {book.genre}
                  </span>
                )}
              </div>
            </div>

            {book.status === 1 && (
              <div className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen size={14} className="text-[#38bdf8]" />
                    <span className="text-sm font-medium text-ink-primary">{t('bookDetail.progress')}</span>
                  </div>
                  {progress != null && (
                    <span className="text-sm font-semibold text-[#38bdf8]">{progress}%</span>
                  )}
                </div>
                {progress != null && (
                  <div className="h-2 bg-bg-hover rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full bg-[#38bdf8] rounded-full transition-all duration-700"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  {pageEditing ? (
                    <>
                      <span className="text-xs text-ink-muted">{t('bookDetail.page')}</span>
                      <input
                        autoFocus
                        type="number"
                        min="0"
                        max={book.pageCount ?? undefined}
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handlePageSave(); if (e.key === 'Escape') setPageEditing(false) }}
                        className="w-20 bg-bg-hover border border-accent/50 rounded-lg px-2 py-1 text-xs text-ink-primary focus:outline-none focus:border-accent"
                      />
                      {book.pageCount && <span className="text-xs text-ink-muted">{t('bookDetail.of')} {book.pageCount}</span>}
                      <button onClick={handlePageSave} className="text-xs text-accent hover:text-accent-hover font-medium ml-1">{t('bookDetail.save')}</button>
                      <button onClick={() => setPageEditing(false)} className="text-xs text-ink-muted hover:text-ink-secondary">{t('bookDetail.cancel')}</button>
                    </>
                  ) : (
                    <button
                      onClick={() => setPageEditing(true)}
                      className="text-xs text-ink-muted hover:text-accent transition-colors flex items-center gap-1.5 group"
                    >
                      <span>
                        {book.currentPage
                          ? `${t('bookDetail.page')} ${book.currentPage}${book.pageCount ? ` ${t('bookDetail.of')} ${book.pageCount}` : ''}`
                          : t('bookDetail.updatePage')}
                      </span>
                      <Edit3 size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {book.description && (
              <div className="card p-6">
                <h2 className="section-label mb-3">{t('bookDetail.description')}</h2>
                <p className="text-sm text-ink-secondary leading-relaxed">{book.description}</p>
              </div>
            )}

            <div className="card p-6">
              <h2 className="section-label mb-2">{t('bookDetail.details')}</h2>
              <div className="divide-y divide-bg-border">
                <DetailRow icon={BookOpen} label={t('bookDetail.detailPages')} value={book.pageCount ? `${book.pageCount}` : null} />
                <DetailRow icon={Hash} label={t('bookDetail.detailISBN')} value={book.isbn} />
                <DetailRow icon={Tag} label={t('bookDetail.detailGenre')} value={book.genre} />
                <DetailRow icon={Calendar} label={t('bookDetail.detailAdded')} value={formatDate(book.dateAdded)} />
                <DetailRow icon={Calendar} label={t('bookDetail.detailStarted')} value={formatDate(book.dateStarted)} />
                <DetailRow icon={Calendar} label={t('bookDetail.detailFinished')} value={formatDate(book.dateFinished)} />
              </div>
            </div>

            {book.notes && (
              <div className="card p-6">
                <h2 className="section-label mb-3 flex items-center gap-2">
                  <FileText size={12} /> {t('bookDetail.notes')}
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-wrap">{book.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
