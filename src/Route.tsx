import App from './App'
import LandingPage from './components/LandingPage'

const APP_TABS = new Set(['electricity', 'water', 'summary'])

export default function Route() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const legacyTab = path === '/' && APP_TABS.has(window.location.hash.slice(1))

  if (legacyTab) {
    window.history.replaceState(null, '', `/app${window.location.hash}`)
    return <App />
  }

  return path === '/app' ? <App /> : <LandingPage />
}
