import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Library, PlusCircle, LogOut, BookMarked, Sun, Moon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useLang } from '../context/LangContext'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { theme, toggle: toggleTheme } = useTheme()
  const { lang, toggle: toggleLang, t } = useLang()
  const navigate = useNavigate()

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/library',   icon: Library,         label: t('nav.library') },
    { to: '/add',       icon: PlusCircle,      label: t('nav.addBook') },
  ]

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 bg-bg-surface border-r border-bg-border flex flex-col">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-bg-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-accent/20 flex items-center justify-center">
                <BookMarked size={16} className="text-accent" strokeWidth={2} />
              </div>
              <span className="font-semibold text-ink-primary tracking-tight">Librarium</span>
            </div>
            <div className="flex items-center gap-1">
              {/* Language toggle */}
              <button
                onClick={toggleLang}
                title="Switch language"
                className="px-1.5 py-1 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-bg-hover transition-all duration-150 text-[11px] font-semibold tracking-wide"
              >
                {lang === 'en' ? 'RU' : 'EN'}
              </button>
              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-bg-hover transition-all duration-150"
              >
                {theme === 'dark' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
              </button>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-bg-hover'
                }`
              }
            >
              <Icon size={16} strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-bg-border">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
            <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
              <span className="text-accent text-xs font-semibold">
                {user?.username?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-ink-primary text-xs font-medium truncate">{user?.username}</p>
              <p className="text-ink-muted text-[10px] truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full mt-1 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-ink-muted hover:text-red-400 hover:bg-red-400/8 transition-all duration-150"
          >
            <LogOut size={15} strokeWidth={1.75} />
            {t('nav.signOut')}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-bg-base">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
