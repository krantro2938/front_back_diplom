import { createContext, useContext, useState, useCallback } from 'react'
import { translations } from '../i18n/translations'

const LangContext = createContext(null)

function get(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj)
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(
    () => localStorage.getItem('lang') || 'en'
  )

  const toggle = useCallback(() => {
    setLang(l => {
      const next = l === 'en' ? 'ru' : 'en'
      localStorage.setItem('lang', next)
      return next
    })
  }, [])

  const t = useCallback((key, vars = {}) => {
    const str = get(translations[lang], key) ?? key
    return str.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '')
  }, [lang])

  return (
    <LangContext.Provider value={{ lang, toggle, t }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
