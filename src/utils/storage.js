const P = 'unas_';

export const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(P + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, val) => localStorage.setItem(P + key, JSON.stringify(val));

export const getConfig = () => load('config', { porcentajeTrabajadora: 50, adminPassword: 'jaque2024' });
export const saveConfig = (c) => save('config', c);

export const getTrabajadoras = () => load('trabajadoras', []);
export const saveTrabajadoras = (t) => save('trabajadoras', t);

export const getTurnos = () => load('turnos', []);
export const saveTurnos = (t) => save('turnos', t);

export const getCierres = () => load('cierres', []);
export const saveCierres = (c) => save('cierres', c);
