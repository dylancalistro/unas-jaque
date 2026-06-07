import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import RegistrarTurnoPage from './pages/RegistrarTurnoPage'
import TrabajadorasPage from './pages/TrabajadorasPage'
import CierreSemanaPag from './pages/CierreSemanaPag'

const TABS = [
  { id: 'dashboard',    icon: '🏠', label: 'Inicio'   },
  { id: 'registrar',   icon: '➕', label: 'Turno'    },
  { id: 'trabajadoras',icon: '👩', label: 'Equipo'   },
  { id: 'cierre',      icon: '📊', label: 'Cierre'   },
]

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [page, setPage] = useState('dashboard')

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':    return <DashboardPage navigate={setPage} />
      case 'registrar':    return <RegistrarTurnoPage navigate={setPage} />
      case 'trabajadoras': return <TrabajadorasPage navigate={setPage} onLogout={() => setLoggedIn(false)} />
      case 'cierre':       return <CierreSemanaPag navigate={setPage} />
      default:             return <DashboardPage navigate={setPage} />
    }
  }

  return (
    <div className="app">
      <div className="page-content">
        {renderPage()}
      </div>
      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-btn ${page === tab.id ? 'active' : ''}`}
            onClick={() => setPage(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
