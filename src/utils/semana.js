export const hoy = () => new Date().toISOString().split('T')[0];

export const ahora = () => new Date().toTimeString().slice(0, 5);

export const getSemanaActual = () => {
  const d = new Date();
  const dow = d.getDay(); // 0=Dom
  const offset = dow === 0 ? 6 : dow - 1; // días desde el lunes
  const lunes = new Date(d);
  lunes.setDate(d.getDate() - offset);
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  return {
    inicio: lunes.toISOString().split('T')[0],
    fin: domingo.toISOString().split('T')[0],
  };
};

export const estaEnSemana = (fecha, inicio, fin) => fecha >= inicio && fecha <= fin;

export const formatFecha = (iso) => {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

export const formatFechaLarga = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export const getDiaNombre = (iso) => {
  if (!iso) return '';
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  return dias[new Date(iso + 'T12:00:00').getDay()];
};

export const formatMonto = (n) =>
  '$ ' + Math.round(Number(n) || 0).toLocaleString('es-AR');
