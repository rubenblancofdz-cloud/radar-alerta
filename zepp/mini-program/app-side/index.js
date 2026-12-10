// Radar Alerta — Side Service (corre dentro de la app Zepp, en el movil).
// ESQUELETO: no compilado ni probado en reloj real.
// Papel: escuchar al reloj por Bluetooth (MessageBuilder) y responder a cada
// peticion con el estado actual, que obtiene por HTTP del servidor local de
// Radar Alerta. Una app de terceros no puede hablar directamente con la
// mini-app del reloj: este Side Service es el puente oficial.
// Patron documentado: el reloj hace request(), el Side Service responde en
// onRequest(); el Side Service puede llamar al reloj con call().
// Ver https://docs.zepp.com/docs/guides/best-practice/bluetooth-communication/
import { MessageBuilder } from '../shared/message-side'
import { normaliseState, DEMO_STATE } from '../utils/protocol'

const STATE_URL = 'http://127.0.0.1:28193/state'
let lastGood = null

const messageBuilder = new MessageBuilder()

async function fetchState() {
  // El servidor local lo levanta Radar Alerta v1.3 (ver MERGE_CHECKLIST).
  // Si no responde (GPS parado, v1.1/v1.2 sin servidor), se devuelve el
  // ultimo estado conocido, y si no hay ninguno, un estado de demostracion
  // para que la pantalla no quede vacia en el simulador.
  try {
    const res = await fetch(STATE_URL)
    if (!res.ok) throw new Error('state HTTP ' + res.status)
    const json = await res.json()
    const state = normaliseState(json)
    if (state) {
      lastGood = state
      return state
    }
  } catch (e) {
    // Sin servidor: no romper la mini-app, devolver lo ultimo conocido.
  }
  return lastGood || { ...DEMO_STATE, ts: Date.now() }
}

AppSideService({
  onInit() {
    messageBuilder.listen(() => {})
    // El reloj pide el estado con method 'GET_STATE'.
    // NOTA: segun la version de ZML que traiga la plantilla de Zeus, este
    // handler puede registrarse como messageBuilder.on('request', ...)
    // o como onRequest. Ver shared/message-side.js y adaptarlo antes
    // de compilar; no dar por buena ninguna de las dos sin comprobarla.
    messageBuilder.on('request', async (ctx) => {
      const state = await fetchState()
      // Responder al reloj con el JSON del estado.
      ctx.response({ data: state })
    })
  },
  onRun() {},
  onDestroy() {}
})
