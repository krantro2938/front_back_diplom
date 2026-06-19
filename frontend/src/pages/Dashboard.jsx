import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, CheckCircle2, Clock3, TrendingUp, Star, BookMarked, ChevronRight, Layers } from 'lucide-react'
import { booksApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import Layout from '../components/Layout'

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`p-2.5 rounded-xl ${color}`}>
        <Icon size={18} strokeWidth={1.75} className="opacity-90" />
      </div>
      <div>
        <p className="text-2xl font-semibold text-ink-primary">{value}</p>
        <p className="text-xs font-medium text-ink-secondary mt-0.5">{label}</p>
        {sub && <p className="text-[11px] text-ink-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    booksApi.getStats()
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-bg-border border-t-accent rounded-full animate-spin" />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-ink-primary">
            {greeting()}, {user?.username} 👋
          </h1>
          <p className="text-ink-muted text-sm mt-1">Here's your reading overview</p>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Layers}
              label="Total Books"
              value={stats.total}
              color="bg-accent/10 text-accent"
            />
            <StatCard
              icon={BookOpen}
              label="Reading Now"
              value={stats.reading}
              color="bg-[#38bdf8]/10 text-[#38bdf8]"
            />
            <StatCard
              icon={CheckCircle2}
              label="Finished"
              value={stats.finished}
              sub={stats.totalPagesRead > 0 ? `${stats.totalPagesRead.toLocaleString()} pages` : undefined}
              color="bg-[#34d399]/10 text-[#34d399]"
            />
            <StatCard
              icon={Star}
              label="Avg. Rating"
              value={stats.averageRating > 0 ? `${stats.averageRating} ★` : '—'}
              sub={stats.wantToRead > 0 ? `${stats.wantToRead} on wishlist` : undefined}
              color="bg-amber-400/10 text-amber-400"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recently Added */}
          {stats?.recentlyAdded?.length > 0 && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-ink-primary">Recently Added</h2>
                <button
                  onClick={() => navigate('/library')}
                  className="text-xs text-accent hover:text-accent-hover flex items-center gap-1 transition-colors"
                >
                  View all <ChevronRight size={13} />
                </button>
              </div>
              <div className="space-y-1">
                {stats.recentlyAdded.map((book) => (
                  <button
                    key={book.id}
                    onClick={() => navigate(`/books/${book.id}`)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-bg-hover transition-all duration-150 text-left group"
                  >
                    <div className="w-8 h-10 rounded-lg bg-bg-hover border border-bg-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {book.coverUrl ? (
                        <img src={book.coverUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <BookMarked size={13} className="text-ink-muted" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-primary truncate group-hover:text-accent transition-colors">{book.title}</p>
                      <p className="text-xs text-ink-muted truncate">{book.author}</p>
                    </div>
                    <StatusBadge status={book.status} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Genre Breakdown */}
          {stats?.genreBreakdown && Object.keys(stats.genreBreakdown).length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-ink-primary mb-5">Genre Breakdown</h2>
              <div className="space-y-3">
                {Object.entries(stats.genreBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 6)
                  .map(([genre, count]) => {
                    const pct = Math.round((count / (stats.total || 1)) * 100)
                    return (
                      <div key={genre}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm text-ink-secondary">{genre}</span>
                          <span className="text-xs text-ink-muted">{count} book{count !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="h-1.5 bg-bg-hover rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent/60 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Empty state */}
        {stats?.total === 0 && (
          <div className="card p-12 text-center">
            <BookMarked size={40} className="text-bg-border mx-auto mb-4" strokeWidth={1} />
            <h3 className="font-semibold text-ink-primary mb-2">Your library is empty</h3>
            <p className="text-ink-muted text-sm mb-6">Start adding books to track your reading journey</p>
            <button onClick={() => navigate('/add')} className="btn-primary mx-auto">
              Add your first book
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
