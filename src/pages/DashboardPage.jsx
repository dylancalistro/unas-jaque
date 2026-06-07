import { useState, useEffect } from 'react'
import { getTurnos, getTrabajadoras, saveTurnos } from '../utils/storage'
import { getSemanaActual, estaEnSemana, formatFecha, getDiaNombre, formatMonto } from '../utils/semana'

const iniciales = (nombre) =>
  (nombre || '?').split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2)

export default function DashboardPage({ navigate }) {
  const [turnos, setTurnos] = useState([])
  const [trabajadoras, setTrabajadoras] = useState([])
  const semana = getSemanaActual()

  const recargar = () => {
    setTurnos(getTurnos())
    setTrabajadoras(getTrabajadoras())
  }

  useEffect(() => { recargar() }, [])

  const turnosSemana = turnos
    .filter(t => estaEnSemana(t.fecha, semana.inicio, semana.fin))
    .sort((a, b) => (b.fecha + b.hora) > (a.fecha + a.hora) ? 1 : -1)

  const totalCobrado = turnosSemana.reduce((s, t) => s + (Number(t.montoPagado) || 0), 0)
  const totalServicios = turnosSemana.reduce((s, t) => s + (Number(t.precio) || 0), 0)
  const pendiente = totalServicios - totalCobrado

  const getWorker = (id) => trabajadoras.find(t => t.id === id)

  const handleDelete = (id) => {
    if (!window.confirm('¿Eliminar este turno?')) return
    const updated = turnos.filter(t => t.id !== id)
    saveTurnos(updated)
    setTurnos(updated)
  }

  const MetodoBadge = ({ m }) => {
    if (m === 'efectivo') return <span className="tag tag-efectivo">💵 Efectivo</span>
    if (m === 'transferencia') return <span className="tag tag-transfer">🏦 Transf.</span>
    return (
      <>
        <span className="tag tag-efectivo">💵 Ef.</span>
        <span className="tag tag-transfer">🏦 Tr.</span>
      </>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>💅 Esta semana</h1>
        <p>{formatFecha(semana.inicio)} — {formatFecha(semana.fin)} · {turnosSemana.length} turno{turnosSemana.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-label">Total cobrado</div>
          <div className="summary-value">{formatMonto(totalCobrado)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Turnos</div>
          <div className="summary-value">{turnosSemana.length}</div>
        </div>
        {pendiente > 0 && (
          <div
            className="summary-card"
            style={{ gridColumn: '1/-1', borderColor: 'var(--warning-border)', background: 'var(--warning-bg)' }}
          >
            <div className="summary-label" style={{ color: 'var(--warning)' }}>Pendiente de cobro de clientes</div>
            <div className="summary-value" style={{ color: 'var(--warning)' }}>{formatMonto(pendiente)}</div>
          </div>
        )}
      </div>

      <div style={{ height: 12 }} />

      {turnosSemana.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">No hay turnos esta semana todavía</div>
          <button
            className="btn btn-primary btn-sm"
            style={{ marginTop: 16, display: 'inline-block' }}
            onClick={() => navigate('registrar')}
          >
            + Registrar primer turno
          </button>
        </div>
      ) : (
        <>
          <div className="section-title">Turnos de la semana</div>
          {turnosSemana.map(t => {
            const worker = getWorker(t.trabajadoraId)
            const nombre = worker?.nombre || 'Desconocida'
            const esParcial = !t.pagadoCompleto
            return (
              <div key={t.id} className="turno-item">
                <div className="turno-worker-badge">{iniciales(nombre)}</div>
                <div className="turno-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="turno-cliente">{t.clienteNombre}</div>
                      <div className="turno-detalle">{nombre} · {getDiaNombre(t.fecha)} {t.hora}</div>
                      <div className="turno-detalle" style={{ marginTop: 1 }}>{t.servicio}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 8 }}>
                      <div className="turno-price">{formatMonto(t.montoPagado)}</div>
                      {esParcial && (
                        <div style={{ fontSize: 11, color: 'var(--warning)' }}>
                          de {formatMonto(t.precio)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="turno-tags">
                    <MetodoBadge m={t.metodoPago} />
                    <span className={`tag ${t.pagoA === 'jefa' ? 'tag-jefa' : 'tag-trabajadora'}`}>
                      {t.pagoA === 'jefa' ? '👑 Jefa' : '💅 ' + nombre.split(' ')[0]}
                    </span>
                    {esParcial && <span className="tag tag-parcial">⚠️ Pago parcial</span>}
                    <button
                      onClick={() => handleDelete(t.id)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: 14, color: 'var(--text-muted)', marginLeft: 'auto', padding: '2px 4px'
                      }}
                      title="Eliminar turno"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </>
      )}

      <div style={{ height: 8 }} />
    </div>
  )
}
