// Radar Alerta — formato JSON compartido movil <-> reloj.
// Es el mismo contrato que sirve el servidor local del movil en
// GET http://127.0.0.1:28193/state (ver ../MERGE_CHECKLIST_v1.3.md, punto 2)
// y que el Side Service reenvia al reloj por Bluetooth.
// NO cambiar las claves sin cambiar a la vez pushLive() en radar-alerta.html
// y Bridge.updateLive() en MainActivity.java.

// Ejemplo de estado real:
// {"speed":87,"limit":100,"alertLabel":"Radar fijo","alertName":"A-4 · Getafe","alertDist":420,"overspeed":false,"ts":1733930000000}
// Sin aviso: alertLabel "", alertName "", alertDist -1.

export const DEMO_STATE = {
  speed: 87,
  limit: 100,
  alertLabel: 'Radar fijo',
  alertName: 'A-4 · Getafe',
  alertDist: 420,
  overspeed: false,
  ts: Date.now()
}

export function isValidState(s) {
  return s && typeof s.speed === 'number' && typeof s.limit === 'number' && typeof s.ts === 'number'
}

export function normaliseState(s) {
  if (!isValidState(s)) return null
  return {
    speed: Math.max(0, Math.round(s.speed)),
    limit: Math.max(0, Math.round(s.limit)),
    alertLabel: typeof s.alertLabel === 'string' ? s.alertLabel : '',
    alertName: typeof s.alertName === 'string' ? s.alertName : '',
    alertDist: typeof s.alertDist === 'number' ? Math.round(s.alertDist) : -1,
    overspeed: s.speed > s.limit,
    ts: s.ts
  }
}

export function formatDist(m) {
  if (typeof m !== 'number' || m < 0) return ''
  return m < 1000 ? m + ' m' : (m / 1000).toFixed(1) + ' km'
}
