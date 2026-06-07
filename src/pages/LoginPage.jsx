import { useState } from 'react'
import { getConfig } from '../utils/storage'

export default function LoginPage({ onLogin }) {
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const config = getConfig()
    if (pass === config.adminPassword) {
      onLogin()
    } else {
      setError('Contraseña incorrecta')
      setPass('')
    }
  }

  return (
    <div className="login-screen">
      <div className="login-logo">💅</div>
      <div className="login-title">Uñas Jaque</div>
      <div className="login-subtitle">Gestión de turnos y cierres</div>
      <div className="login-card">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Contraseña</label>
            <input
              type="password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              placeholder="Ingresá tu contraseña"
              autoFocus
            />
          </div>
          {error && (
            <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-primary">
            Entrar
          </button>
        </form>
        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          Contraseña por defecto: <strong>jaque2024</strong>
        </div>
      </div>
    </div>
  )
}
