import { useState, useEffect } from 'react'
import { getTrabajadoras, saveTrabajadoras, getConfig, saveConfig, genId } from '../utils/storage'

export default function TrabajadorasPage({ navigate, onLogout }) {
  const [trabajadoras, setTrabajadoras] = useState([])
  const [config, setConfig] = useState({ porcentajeTrabajadora: 50, adminPassword: 'jaque2024' })
  const [nuevaNombre, setNuevaNombre] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editPct, setEditPct] = useState('')
  const [editandoPct, setEditandoPct] = useState(false)
  const [showChangePass, setShowChangePass] = useState(false)
  const [passActual, setPassActual] = useState('')
  const [passNueva, setPassNueva] = useState('')
  const [passConfirm, setPassConfirm] = useState('')
  const [passError, setPassError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    setTrabajadoras(getTrabajadoras())
    const c = getConfig()
    setConfig(c)
    setEditPct(String(c.porcentajeTrabajadora))
  }, [])

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2800) }

  const agregarTrabajadora = () => {
    if (!nuevaNombre.trim()) return
    const nueva = { id: genId(), nombre: nuevaNombre.trim(), activa: true }
    const updated = [...trabajadoras, nueva]
    saveTrabajadoras(updated)
    setTrabajadoras(updated)
    setNuevaNombre('')
    setShowAdd(false)
    flash(`✅ ${nueva.nombre} agregada`)
  }

  const toggleActiva = (id) => {
    const updated = trabajadoras.map(t => t.id === id ? { ...t, activa: !t.activa } : t)
    saveTrabajadoras(updated)
    setTrabajadoras(updated)
  }

  const guardarPorcentaje = () => {
    const val = Number(editPct)
    if (isNaN(val) || val < 0 || val > 100) {
      flash('El porcentaje debe ser entre 0 y 100')
      return
    }
    const updated = { ...config, porcentajeTrabajadora: val }
    saveConfig(updated)
    setConfig(updated)
    setEditandoPct(false)
    flash('✅ Porcentaje actualizado')
  }

  const cambiarContrasena = () => {
    setPassError('')
    if (passActual !== config.adminPassword) { setPassError('Contraseña actual incorrecta'); return }
    if (passNueva.length < 4) { setPassError('La nueva contraseña debe tener al menos 4 caracteres'); return }
    if (passNueva !== passConfirm) { setPassError('Las contraseñas no coinciden'); return }
    const updated = { ...config, adminPassword: passNueva }
    saveConfig(updated)
    setConfig(updated)
    setPassActual(''); setPassNueva(''); setPassConfirm('')
    setShowChangePass(false)
    flash('✅ Contraseña actualizada')
  }

  const activas = trabajadoras.filter(t => t.activa)
  const inactivas = trabajadoras.filter(t => !t.activa)

  return (
    <div>
      <div className="page-header">
        <h1>Mi Equipo</h1>
        <p>Trabajadoras y configuración</p>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      {/* Porcentaje global */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Porcentaje trabajadoras</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Igual para todas</div>
          </div>
          {!editandoPct ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--primary)' }}>
                {config.porcentajeTrabajadora}%
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditandoPct(true)}>
                Editar
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={editPct}
                onChange={e => setEditPct(e.target.value)}
                min={0} max={100}
                style={{
                  width: 72, padding: '8px', border: '1.5px solid var(--primary)',
                  borderRadius: 8, fontSize: 18, fontWeight: 700, textAlign: 'center', outline: 'none'
                }}
              />
              <button className="btn btn-primary btn-sm" onClick={guardarPorcentaje}>OK</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditandoPct(false)}>✕</button>
            </div>
          )}
        </div>
        <div style={{
          fontSize: 13, color: 'var(--primary-dark)', background: 'var(--primary-light)',
          borderRadius: 8, padding: '8px 12px'
        }}>
          La jefa se queda con el <strong>{100 - config.porcentajeTrabajadora}%</strong>
        </div>
      </div>

      {/* Trabajadoras activas */}
      <div className="section-title">Trabajadoras activas ({activas.length})</div>

      {activas.map(t => (
        <div key={t.id} className="trabajadora-item">
          <div className="trabajadora-avatar">{t.nombre[0].toUpperCase()}</div>
          <div className="trabajadora-nombre">{t.nombre}</div>
          <div className="trabajadora-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => toggleActiva(t.id)}>
              Pausar
            </button>
          </div>
        </div>
      ))}

      {activas.length === 0 && (
        <div className="alert alert-warning">No hay trabajadoras activas todavía</div>
      )}

      {/* Agregar trabajadora */}
      {showAdd ? (
        <div style={{ padding: '4px 16px 12px' }}>
          <div className="field">
            <label>Nombre de la trabajadora</label>
            <input
              type="text"
              value={nuevaNombre}
              onChange={e => setNuevaNombre(e.target.value)}
              placeholder="Ej: Analía"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && agregarTrabajadora()}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={agregarTrabajadora}>Agregar</button>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancelar</button>
          </div>
        </div>
      ) : (
        <div style={{ padding: '4px 16px 8px' }}>
          <button className="btn btn-secondary" onClick={() => setShowAdd(true)}>
            + Agregar trabajadora
          </button>
        </div>
      )}

      {/* Inactivas */}
      {inactivas.length > 0 && (
        <>
          <div className="section-title">Pausadas ({inactivas.length})</div>
          {inactivas.map(t => (
            <div key={t.id} className="trabajadora-item" style={{ opacity: 0.55 }}>
              <div className="trabajadora-avatar" style={{ background: '#f0f0f0', color: '#999' }}>
                {t.nombre[0].toUpperCase()}
              </div>
              <div className="trabajadora-nombre">{t.nombre}</div>
              <div className="trabajadora-actions">
                <button className="btn btn-primary btn-sm" onClick={() => toggleActiva(t.id)}>
                  Activar
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* Seguridad */}
      <div className="section-title">Seguridad</div>
      {!showChangePass ? (
        <div style={{ padding: '0 16px 8px' }}>
          <button className="btn btn-secondary" onClick={() => setShowChangePass(true)}>
            🔐 Cambiar contraseña
          </button>
        </div>
      ) : (
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 14 }}>Cambiar contraseña</div>
          <div className="field">
            <label>Contraseña actual</label>
            <input type="password" value={passActual} onChange={e => setPassActual(e.target.value)} />
          </div>
          <div className="field">
            <label>Nueva contraseña</label>
            <input type="password" value={passNueva} onChange={e => setPassNueva(e.target.value)} />
          </div>
          <div className="field">
            <label>Confirmar nueva</label>
            <input type="password" value={passConfirm} onChange={e => setPassConfirm(e.target.value)} />
          </div>
          {passError && <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 10 }}>{passError}</div>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={cambiarContrasena}>Cambiar</button>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setShowChangePass(false); setPassError('') }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Logout */}
      <div style={{ padding: '8px 16px 28px' }}>
        <button
          className="btn btn-danger"
          onClick={() => { if (window.confirm('¿Cerrar sesión?')) onLogout() }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
