import { useState, useEffect } from 'react'
import { getTrabajadoras, getTurnos, saveTurnos, genId } from '../utils/storage'
import { hoy, ahora } from '../utils/semana'

const FORM_INICIAL = () => ({
  trabajadoraId: '',
  fecha: hoy(),
  hora: ahora(),
  clienteNombre: '',
  servicio: '',
  precio: '',
  pagadoCompleto: true,
  montoPagado: '',
  metodoPago: 'efectivo',
  montoEfectivo: '',
  montoTransferencia: '',
  pagoA: 'jefa',
})

export default function RegistrarTurnoPage({ navigate }) {
  const [form, setForm] = useState(FORM_INICIAL())
  const [trabajadoras, setTrabajadoras] = useState([])
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const activas = getTrabajadoras().filter(w => w.activa)
    setTrabajadoras(activas)
    if (activas.length === 1) {
      setForm(f => ({ ...f, trabajadoraId: activas[0].id }))
    }
  }, [])

  const set = (key, val) => {
    setForm(prev => {
      const f = { ...prev, [key]: val }
      if (key === 'precio' && f.pagadoCompleto) f.montoPagado = val
      if (key === 'pagadoCompleto') f.montoPagado = val ? f.precio : ''
      return f
    })
  }

  const validate = () => {
    const e = {}
    if (!form.trabajadoraId) e.trabajadoraId = 'Seleccioná una trabajadora'
    if (!form.clienteNombre.trim()) e.clienteNombre = 'Ingresá el nombre del cliente'
    if (!form.servicio.trim()) e.servicio = 'Describí el servicio'
    if (!form.precio || Number(form.precio) <= 0) e.precio = 'Ingresá el precio del servicio'
    if (!form.pagadoCompleto && (!form.montoPagado || Number(form.montoPagado) <= 0)) {
      e.montoPagado = 'Ingresá el monto que pagó'
    }
    if (form.metodoPago === 'ambos') {
      if (!form.montoEfectivo || !form.montoTransferencia) {
        e.montos = 'Completá los montos de efectivo y transferencia'
      }
    }
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setErrors({})

    const montoPagado = form.pagadoCompleto ? Number(form.precio) : Number(form.montoPagado)
    let montoEfectivo = 0
    let montoTransferencia = 0

    if (form.metodoPago === 'efectivo') montoEfectivo = montoPagado
    else if (form.metodoPago === 'transferencia') montoTransferencia = montoPagado
    else {
      montoEfectivo = Number(form.montoEfectivo)
      montoTransferencia = Number(form.montoTransferencia)
    }

    const nuevo = {
      id: genId(),
      trabajadoraId: form.trabajadoraId,
      fecha: form.fecha,
      hora: form.hora,
      clienteNombre: form.clienteNombre.trim(),
      servicio: form.servicio.trim(),
      precio: Number(form.precio),
      pagadoCompleto: form.pagadoCompleto,
      montoPagado,
      metodoPago: form.metodoPago,
      montoEfectivo,
      montoTransferencia,
      pagoA: form.pagoA,
    }

    saveTurnos([...getTurnos(), nuevo])
    setSaved(true)
    setForm({ ...FORM_INICIAL(), trabajadoraId: form.trabajadoraId, fecha: form.fecha })
    setTimeout(() => setSaved(false), 2500)
  }

  const Err = ({ k }) =>
    errors[k] ? <div className="field-error">{errors[k]}</div> : null

  if (trabajadoras.length === 0) {
    return (
      <div>
        <div className="page-header"><h1>Registrar turno</h1></div>
        <div className="empty-state">
          <div className="empty-state-icon">👩</div>
          <div className="empty-state-text">Primero agregá una trabajadora en la sección Equipo</div>
          <button
            className="btn btn-primary btn-sm"
            style={{ marginTop: 16, display: 'inline-block' }}
            onClick={() => navigate('trabajadoras')}
          >
            Ir a Equipo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header"><h1>Registrar turno</h1></div>

      {saved && (
        <div className="alert alert-success">✅ Turno guardado correctamente</div>
      )}

      <div style={{ padding: '8px 16px' }}>

        <div className="field">
          <label>Trabajadora</label>
          <select value={form.trabajadoraId} onChange={e => set('trabajadoraId', e.target.value)}>
            <option value="">Seleccionar...</option>
            {trabajadoras.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
          <Err k="trabajadoraId" />
        </div>

        <div className="input-row">
          <div className="field">
            <label>Fecha</label>
            <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} />
          </div>
          <div className="field">
            <label>Hora</label>
            <input type="time" value={form.hora} onChange={e => set('hora', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Nombre del cliente</label>
          <input
            type="text"
            value={form.clienteNombre}
            onChange={e => set('clienteNombre', e.target.value)}
            placeholder="Ej: María González"
          />
          <Err k="clienteNombre" />
        </div>

        <div className="field">
          <label>Servicio realizado</label>
          <input
            type="text"
            value={form.servicio}
            onChange={e => set('servicio', e.target.value)}
            placeholder="Ej: Acrílicas con diseño"
          />
          <Err k="servicio" />
        </div>

        <div className="field">
          <label>Precio del servicio</label>
          <input
            type="number"
            value={form.precio}
            onChange={e => set('precio', e.target.value)}
            placeholder="0"
            inputMode="numeric"
          />
          <Err k="precio" />
        </div>

        <div className="field">
          <label>¿Pagó el total?</label>
          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-btn ${form.pagadoCompleto ? 'selected' : ''}`}
              onClick={() => set('pagadoCompleto', true)}
            >
              ✅ Pagó todo
            </button>
            <button
              type="button"
              className={`toggle-btn ${!form.pagadoCompleto ? 'selected' : ''}`}
              onClick={() => set('pagadoCompleto', false)}
            >
              ⚠️ Pago parcial
            </button>
          </div>
        </div>

        {!form.pagadoCompleto && (
          <div className="field">
            <label>Monto pagado</label>
            <input
              type="number"
              value={form.montoPagado}
              onChange={e => set('montoPagado', e.target.value)}
              placeholder="0"
              inputMode="numeric"
            />
            <Err k="montoPagado" />
          </div>
        )}

        <div className="field">
          <label>Método de pago</label>
          <div className="toggle-group">
            {[
              { id: 'efectivo', label: '💵 Efectivo' },
              { id: 'transferencia', label: '🏦 Transferencia' },
              { id: 'ambos', label: '💵🏦 Ambos' },
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`toggle-btn ${form.metodoPago === m.id ? 'selected' : ''}`}
                onClick={() => set('metodoPago', m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {form.metodoPago === 'ambos' && (
          <>
            <div className="input-row">
              <div className="field">
                <label>Monto efectivo</label>
                <input
                  type="number"
                  value={form.montoEfectivo}
                  onChange={e => set('montoEfectivo', e.target.value)}
                  placeholder="0"
                  inputMode="numeric"
                />
              </div>
              <div className="field">
                <label>Monto transferencia</label>
                <input
                  type="number"
                  value={form.montoTransferencia}
                  onChange={e => set('montoTransferencia', e.target.value)}
                  placeholder="0"
                  inputMode="numeric"
                />
              </div>
            </div>
            <Err k="montos" />
          </>
        )}

        <div className="field">
          <label>El pago lo recibió</label>
          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-btn ${form.pagoA === 'jefa' ? 'selected' : ''}`}
              onClick={() => set('pagoA', 'jefa')}
            >
              👑 La jefa
            </button>
            <button
              type="button"
              className={`toggle-btn ${form.pagoA === 'trabajadora' ? 'selected' : ''}`}
              onClick={() => set('pagoA', 'trabajadora')}
            >
              💅 La trabajadora
            </button>
          </div>
        </div>

        <div style={{ height: 8 }} />
        <button className="btn btn-primary" onClick={handleSave}>Guardar turno</button>
        <div style={{ height: 20 }} />
      </div>
    </div>
  )
}
