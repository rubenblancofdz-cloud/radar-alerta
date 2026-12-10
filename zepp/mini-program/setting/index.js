// Radar Alerta — Settings App (ajustes dentro de la app Zepp, en el movil).
// Minima: distancia de aviso. Los cambios se guardan en settingsStorage y
// el Side Service los puede leer; la distancia efectiva la sigue mandando
// Radar Alerta en el movil, asi que este ajuste es informativo en v0.1.
import { settingsStorage } from '@zos/settings'

AppSettings({
  state: {
    props: {},
    dist: 800
  },
  onInit() {
    const saved = settingsStorage.getItem('alertDist')
    if (saved) this.state.dist = parseInt(saved, 10) || 800
  },
  build(ctx) {
    ctx.text('Distancia de aviso en el movil: ' + this.state.dist + ' m. Cambiala en Radar Alerta > Ajustes; este ajuste solo la muestra.')
  }
})
