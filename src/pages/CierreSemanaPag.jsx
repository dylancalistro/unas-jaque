import { useState, useEffect } from 'react'
import { getTurnos, getTrabajadoras, getConfig, getCierres, saveCierres, genId } from '../utils/storage'
import { getSemanaActual, estaEnSemana, formatFecha, formatFechaLarga, formatMonto } from '../utils/semana'

function calcularCierre(turnosSemana, trabajadoras, porcentaje) {
  const todas = trabajadoras.filter(
    w => w.activa || turnosSemana.some(t => t.trabajadoraId === w.id)
  )
  return todas
    .map(worker => {
      const sus = turnosSemana.filter(t => t.trabajadoraId === worker.id)
      const totalCobrado = sus.reduce((s, t) => s + (Number(t.montoPagado) || 0), 0)
      const totalServicios = sus.reduce((s, t) => s + (Number(t.precio) || 0), 0)
      const pendienteCobro = totalServicios - totalCobrado

      const recibioDirectamente = sus
        .filter(t => t.pagoA === 'trabajadora')
        .reduce((s, t) => s + (Number(t.montoPagado) || 0), 0)

      const recibioJefa = sus
        .filter(t => t.pagoA === 'jefa')
        .reduce((s, t) => s + (Number(t.montoPagado) || 0), 0)

      const porcionTrabajadora = Math.round(totalCobrado * porcentaje / 100)
      const porcionJefa = totalCobrado - porcionTrabajadora

      // positivo = jefa le debe a la trabajadora
      // negativo = trabajadora le debe a la jefa
      const saldoATrabajadora = porcionTrabajadora - recibioDirectamente

      return {
        worker,
        turnos: sus.length,
        totalCobrado,
        totalServicios,
        pendienteCobro,
        recibioDirectamente,
        recibioJefa,
        porcionTrabajadora,
        porcionJefa,
        saldoATrabajadora,
      }
    })
    .filter(r => r.turnos > 0)
}

export default function CierreSemanaPag({ navigate }) {
  const [turnos, setTurnos] = useState([])
  const [trabajadoras, setTrabajadoras] = useState([])
  const [config, setConfig] = useState({ porcentajeTrabajadora: 50 })
  const [cierres, setCierres] = useState([])
  const [confirmando, setConfirmando] = useState(false)
  const [showHistorial, setShowHistorial] = useState(false)
  const semana = getSemanaActual()

  useEffect(() => {
    setTurnos(getTurnos())
    setTrabajadoras(getTrabajadoras())
    setConfig(getConfig())
    setCierres(getCierres())
  }, [])

  const turnosSemana = turnos.filter(t => estaEnSemana(t.fecha, semana.inicio, semana.fin))
  const yaHayCierre = cierres.some(c => c.semanaInicio === semana.inicio)
  const detalle = calcularCierre(turnosSemana, trabajadoras, config.porcentajeTrabajadora)

  const totalGenerado = detalle.reduce((s, d) => s + d.totalCobrado, 0)
  const totalJefa = detalle.reduce((s, d) => s + d.porcionJefa, 0)
  const totalTrabajadoras = detalle.reduce((s, d) => s + d.porcionTrabajadora, 0)
  const totalEntroJefa = detalle.reduce((s, d) => s + d.recibioJefa, 0)
  const totalDebeJefaATrabajadoras = detalle.reduce((s, d) => s + Math.max(0, d.saldoATrabajadora), 0)

  const hacerCierre = () => {
    const nuevo = {
      id: genId(),
      semanaInicio: semana.inicio,
      semanaFin: semana.fin,
      fechaCierre: new Date().toISOString().split('T')[0],
      porcentaje: config.porcentajeTrabajadora,
      totalGenerado,
      detalle: detalle.map(d => ({
        trabajadoraId: d.worker.id,
        trabajadoraNombre: d.worker.nombre,
        turnos: d.turnos,
        totalCobrado: d.totalCobrado,
        porcionTrabajadora: d.porcionTrabajadora,
        porcionJefa: d.porcionJefa,
        recibioDirectamente: d.recibioDirectamente,
        recibioJefa: d.recibioJefa,
        saldoATrabajadora: d.saldoATrabajadora,
      })),
    }
    const updated = [nuevo, ...cierres]
    saveCierres(updated)
    setCierres(updated)
    setConfirmando(false)
  }

  return (
    <div>
      <div className="page-header">
        <h1>📊 Cierre semanal</h1>
        <p>{formatFechaLarga(semana.inicio)} — {formatFechaLarga(semana.fin)}</p>
      </div>

      {turnosSemana.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-text">No hay turnos esta semana para cerrar</div>
          <button
            className="btn btn-primary btn-sm"
            style={{ marginTop: 16, display: 'inline-block' }}
            onClick={() => navigate('registrar')}
          >
            Registrar turnos
          </button>
        </div>
      ) : (
        <>
          {/* Resumen de la jefa */}
          <div className="card" style={{ borderColor: 'var(--primary)', background: 'var(--primary-light)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--primary-dark)', marginBottom: 12 }}>
              👑 Resumen de la jefa
            </div>
            <div className="cierre-row">
              <span className="cierre-row-label">Total generado esta semana</span>
              <span className="cierre-row-value">{formatMonto(totalGenerado)}</span>
            </div>
            <div className="cierre-row">
              <span className="cierre-row-label">Dinero que entró a la jefa</span>
              <span className="cierre-row-value">{formatMonto(totalEntroJefa)}</span>
            </div>
            <div className="cierre-row">
              <span className="cierre-row-label">Debe transferir a trabajadoras</span>
              <span className="cierre-row-value" style={{ color: 'var(--danger)' }}>
                {formatMonto(totalDebeJefaATrabajadoras)}
              </span>
            </div>
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8 }}>
              <div className="cierre-row" style={{ borderBottom: 'none' }}>
                <span style={{ fontWeight: 700 }}>
                  Ganancia neta jefa ({100 - config.porcentajeTrabajadora}%)
                </span>
                <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--primary-dark)' }}>
                  {formatMonto(totalJefa)}
                </span>
              </div>
            </div>
          </div>

          {/* Por trabajadora */}
          <div className="section-title">
            Por trabajadora ({config.porcentajeTrabajadora}% cada una)
          </div>

          {detalle.map(d => (
            <div key={d.worker.id} className="cierre-worker">
              <div className="cierre-worker-header">
                <div>
                  <div className="cierre-worker-name">{d.worker.nombre}</div>
                  <div className="cierre-worker-total">
                    {d.turnos} turno{d.turnos !== 1 ? 's' : ''} · cobrado {formatMonto(d.totalCobrado)}
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: 22, color: 'var(--primary-dark)' }}>
                  {formatMonto(d.porcionTrabajadora)}
                </div>
              </div>
              <div className="cierre-worker-body">
                <div className="cierre-row">
                  <span className="cierre-row-label">Le corresponde ({config.porcentajeTrabajadora}%)</span>
                  <span className="cierre-row-value">{formatMonto(d.porcionTrabajadora)}</span>
                </div>
                <div className="cierre-row">
                  <span className="cierre-row-label">Ya recibió directo de clientes</span>
                  <span className="cierre-row-value">{formatMonto(d.recibioDirectamente)}</span>
                </div>
                <div className="cierre-row" style={{ borderBottom: 'none', paddingTop: 8 }}>
                  {d.saldoATrabajadora >= 0 ? (
                    <>
                      <span style={{ fontWeight: 700 }}>→ Jefa le transfiere</span>
                      <span className="cierre-saldo-positivo">{formatMonto(d.saldoATrabajadora)}</span>
                    </>
                  ) : (
                    <>
                      <span style={{ fontWeight: 700 }}>← Trabajadora le devuelve a jefa</span>
                      <span className="cierre-saldo-negativo">{formatMonto(Math.abs(d.saldoATrabajadora))}</span>
                    </>
                  )}
                </div>
                {d.pendienteCobro > 0 && (
                  <div style={{
                    marginTop: 10, background: 'var(--warning-bg)', borderRadius: 8,
                    padding: '8px 10px', fontSize: 13, color: 'var(--warning)',
                    border: '1px solid var(--warning-border)'
                  }}>
                    ⚠️ Clientes deben {formatMonto(d.pendienteCobro)} todavía
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Acciones */}
          {!yaHayCierre && !confirmando && (
            <div style={{ padding: '8px 16px' }}>
              <button className="btn btn-primary" onClick={() => setConfirmando(true)}>
                ✅ Registrar cierre de esta semana
              </button>
            </div>
          )}

          {confirmando && (
            <div className="card" style={{ borderColor: 'var(--primary)' }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>¿Confirmar cierre de semana?</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                Esto guarda un registro del cierre. Los turnos quedan visibles igualmente.
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={hacerCierre}>
                  ✅ Confirmar
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setConfirmando(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {yaHayCierre && (
            <div className="alert alert-success">✅ Esta semana ya fue cerrada y registrada</div>
          )}
        </>
      )}

      {/* Historial */}
      {cierres.length > 0 && (
        <>
          <div style={{
            padding: '10px 16px 4px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div className="section-title" style={{ padding: 0 }}>Historial de cierres</div>
            <button
              onClick={() => setShowHistorial(!showHistorial)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 13, color: 'var(--primary)', fontWeight: 700
              }}
            >
              {showHistorial ? 'Ocultar' : `Ver (${cierres.length})`}
            </button>
          </div>

          {showHistorial && cierres.map(c => (
            <div key={c.id} className="card" style={{ borderLeft: '3px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  {formatFecha(c.semanaInicio)} — {formatFecha(c.semanaFin)}
                </div>
                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  {formatMonto(c.totalGenerado)}
                </div>
              </div>
              {c.detalle.map(d => (
                <div
                  key={d.trabajadoraId}
                  style={{
                    fontSize: 13, display: 'flex', justifyContent: 'space-between',
                    padding: '4px 0', borderTop: '1px solid #faf0f5'
                  }}
                >
                  <span>{d.trabajadoraNombre}</span>
                  <span style={{ fontWeight: 600 }}>
                    {d.saldoATrabajadora >= 0
                      ? `Cobrar ${formatMonto(d.saldoATrabajadora)}`
                      : `Devolver ${formatMonto(Math.abs(d.saldoATrabajadora))}`
                    }
                  </span>
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      <div style={{ height: 16 }} />
    </div>
  )
}
