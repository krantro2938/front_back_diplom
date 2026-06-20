import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Link as LinkIcon } from 'lucide-react'
import { booksApi } from '../services/api'
import { StarRating } from '../components/StarRating'
import Layout from '../components/Layout'
import { useLang } from '../context/LangContext'

const GENRES = [
  'Fiction', 'Non-Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Thriller',
  'Romance', 'Historical Fiction', 'Biography', 'Self-Help', 'Science', 'History',
  'Philosophy', 'Psychology', 'Business', 'Technology', 'Art', 'Poetry', 'Other'
]

const EMPTY = {
  title: '', author: '', isbn: '', genre: '', coverUrl: '', description: '',
  status: 0, rating: null, notes: '', pageCount: '', currentPage: '',
  dateStarted: '', dateFinished: '',
}

function toDateInput(val) {
  if (!val) return ''
  return val.split('T')[0]
}

export default function BookForm({ mode = 'add' }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const { t } = useLang()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(mode === 'edit')
  const [error, setError] = useState('')

  const STATUS_OPTIONS = [
    { value: 0, label: t('status.wantToRead') },
    { value: 1, label: t('status.reading') },
    { value: 2, label: t('status.finished') },
    { value: 3, label: t('status.abandoned') },
  ]

  useEffect(() => {
    if (mode !== 'edit' || !id) return
    booksApi.getOne(id).then(({ data }) => {
      setForm({
        title: data.title || '',
        author: data.author || '',
        isbn: data.isbn || '',
        genre: data.genre || '',
        coverUrl: data.coverUrl || '',
        description: data.description || '',
        status: data.status,
        rating: data.rating,
        notes: data.notes || '',
        pageCount: data.pageCount ?? '',
        currentPage: data.currentPage ?? '',
        dateStarted: toDateInput(data.dateStarted),
        dateFinished: toDateInput(data.dateFinished),
      })
    }).catch(() => navigate('/library')).finally(() => setFetchLoading(false))
  }, [id, mode, navigate])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim() || !form.author.trim()) {
      setError(t('bookForm.validationError'))
      return
    }
    setLoading(true)
    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim() || null,
      genre: form.genre || null,
      coverUrl: form.coverUrl.trim() || null,
      description: form.description.trim() || null,
      status: form.status,
      rating: form.rating,
      notes: form.notes.trim() || null,
      pageCount: form.pageCount !== '' ? parseInt(form.pageCount) : null,
      currentPage: form.currentPage !== '' ? parseInt(form.currentPage) : null,
      dateStarted: form.dateStarted || null,
      dateFinished: form.dateFinished || null,
    }
    try {
      if (mode === 'edit') {
        await booksApi.update(id, payload)
        navigate(`/books/${id}`)
      } else {
        const { data } = await booksApi.create(payload)
        navigate(`/books/${data.id}`)
      }
    } catch (err) {
      setError(err.response?.data?.message || t('bookForm.saveError'))
    } finally {
      setLoading(false)
    }
  }

  if (fetchLoading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-bg-border border-t-accent rounded-full animate-spin" />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="max-w-2xl animate-fade-in">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-ink-primary">
              {mode === 'edit' ? t('bookForm.editTitle') : t('bookForm.addTitle')}
            </h1>
            <p className="text-ink-muted text-sm mt-0.5">
              {mode === 'edit' ? t('bookForm.editSubtitle') : t('bookForm.addSubtitle')}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card p-6 space-y-4">
            <h2 className="section-label">{t('bookForm.sectionDetails')}</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                  {t('bookForm.fieldTitle')} <span className="text-red-400">{t('bookForm.required')}</span>
                </label>
                <input
                  className="input-field"
                  placeholder={t('bookForm.titlePlaceholder')}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                  {t('bookForm.fieldAuthor')} <span className="text-red-400">{t('bookForm.required')}</span>
                </label>
                <input
                  className="input-field"
                  placeholder={t('bookForm.authorPlaceholder')}
                  value={form.author}
                  onChange={(e) => set('author', e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldGenre')}</label>
                  <select
                    className="input-field"
                    value={form.genre}
                    onChange={(e) => set('genre', e.target.value)}
                  >
                    <option value="">{t('bookForm.selectGenre')}</option>
                    {GENRES.map((g) => <option key={g} value={g}>{t(`genres.${g}`)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldISBN')}</label>
                  <input
                    className="input-field"
                    placeholder="978-..."
                    value={form.isbn}
                    onChange={(e) => set('isbn', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                  <span className="flex items-center gap-1.5"><LinkIcon size={11} /> {t('bookForm.fieldCoverUrl')}</span>
                </label>
                <input
                  className="input-field"
                  placeholder={t('bookForm.coverUrlPlaceholder')}
                  value={form.coverUrl}
                  onChange={(e) => set('coverUrl', e.target.value)}
                />
                {form.coverUrl && (
                  <img
                    src={form.coverUrl}
                    alt="Cover preview"
                    className="mt-3 w-16 h-20 object-cover rounded-lg border border-bg-border"
                    onError={(e) => e.currentTarget.classList.add('hidden')}
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldDescription')}</label>
                <textarea
                  className="input-field resize-none"
                  rows={3}
                  placeholder={t('bookForm.descriptionPlaceholder')}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="section-label">{t('bookForm.sectionStatus')}</h2>
            <div className="grid grid-cols-2 gap-3">
              {STATUS_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => set('status', o.value)}
                  className={`py-2.5 px-4 rounded-xl text-sm font-medium border transition-all duration-150 ${
                    form.status === o.value
                      ? 'bg-accent/15 border-accent/40 text-accent'
                      : 'border-bg-border text-ink-secondary hover:border-bg-hover hover:text-ink-primary'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldPageCount')}</label>
                <input
                  type="number"
                  min="1"
                  className="input-field"
                  placeholder="0"
                  value={form.pageCount}
                  onChange={(e) => set('pageCount', e.target.value)}
                />
              </div>
              {form.status === 1 && (
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldCurrentPage')}</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    placeholder="0"
                    value={form.currentPage}
                    onChange={(e) => set('currentPage', e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(form.status === 1 || form.status === 2) && (
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldDateStarted')}</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.dateStarted}
                    onChange={(e) => set('dateStarted', e.target.value)}
                  />
                </div>
              )}
              {form.status === 2 && (
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldDateFinished')}</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.dateFinished}
                    onChange={(e) => set('dateFinished', e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="section-label">{t('bookForm.sectionReview')}</h2>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-2">{t('bookForm.fieldRating')}</label>
              <StarRating value={form.rating} onChange={(v) => set('rating', v)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('bookForm.fieldNotes')}</label>
              <textarea
                className="input-field resize-none"
                rows={4}
                placeholder={t('bookForm.notesPlaceholder')}
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pb-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
              {t('bookForm.cancel')}
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-bg-base/40 border-t-bg-base rounded-full animate-spin" />
                  {t('bookForm.saving')}
                </span>
              ) : mode === 'edit' ? t('bookForm.saveChanges') : t('bookForm.addToLibrary')}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
