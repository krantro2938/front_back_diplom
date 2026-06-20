import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookMarked, Eye, EyeOff } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'

export default function Register() {
  const { login } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) { setError(t('auth.register.passwordTooShort')); return }
    setLoading(true)
    try {
      const { data } = await authApi.register(form)
      login({ username: data.username, email: data.email }, data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || t('auth.register.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-accent/15 mb-4">
            <BookMarked size={22} className="text-accent" strokeWidth={1.75} />
          </div>
          <h1 className="text-2xl font-semibold text-ink-primary tracking-tight">Librarium</h1>
          <p className="text-ink-muted text-sm mt-1.5">{t('auth.register.subtitle')}</p>
        </div>

        <div className="card p-8">
          <h2 className="text-lg font-semibold text-ink-primary mb-6">{t('auth.register.title')}</h2>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('auth.register.username')}</label>
              <input
                type="text"
                className="input-field"
                placeholder={t('auth.register.usernamePlaceholder')}
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('auth.register.email')}</label>
              <input
                type="email"
                className="input-field"
                placeholder={t('auth.register.emailPlaceholder')}
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">{t('auth.register.password')}</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-11"
                  placeholder={t('auth.register.passwordPlaceholder')}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-secondary transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t('auth.register.submitting')}
                </span>
              ) : t('auth.register.submit')}
            </button>
          </form>

          <p className="text-center text-sm text-ink-muted mt-6">
            {t('auth.register.alreadyHave')}{' '}
            <Link to="/login" className="text-accent hover:text-accent-hover transition-colors font-medium">
              {t('auth.register.signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
