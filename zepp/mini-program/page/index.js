// Radar Alerta — Device App, pantalla principal (Amazfit Bip 5, 320 x 380).
// ESQUELETO: no compilado ni probado en reloj real ni en simulador.
// Diseno para 320x380: velocidad enorme arriba, limite debajo, aviso abajo.
// Pide el estado al Side Service cada 2 segundos (polling; el telefono no
// puede hacer push al reloj). Vibra cuando cambia el aviso o hay exceso.
// API de Zepp OS 2.0 (Bip 5): hmUI.createWidget / hmUI.prop.TEXT.
// La vibracion exacta depende de la API_LEVEL: verificar en el simulador
// para API_LEVEL 2.0 antes de darla por buena (ver buzz()).
import { getApp } from '@zos/app'
import { formatDist } from '../utils/protocol'

const POLL_MS = 2000
let timer = null
let lastAlertKey = ''
let widgets = {}

function buzz() {
  // Vibracion al cambiar de aviso. NO inventar una API: si el entorno no
  // expone vibrate, no hacer nada y que el aviso llegue por notificacion.
  try {
    if (typeof vibrate === 'function') vibrate({ mode: 1 })
  } catch (e) {}
}

function setText(w, text) {
  if (w) w.setProperty(hmUI.prop.TEXT, text)
}

function render(state) {
  if (!state) return
  const over = state.speed > state.limit && state.limit > 0
  setText(widgets.speed, String(state.speed))
  widgets.speed.setProperty(hmUI.prop.COLOR, over ? 0xff3b30 : 0xffffff)
  setText(widgets.unit, 'km/h  ·  Límite ' + state.limit)
  if (state.alertDist >= 0 && state.alertLabel) {
    setText(widgets.alertLabel, state.alertLabel)
    setText(widgets.alertName, state.alertName + ' — ' + formatDist(state.alertDist))
  } else {
    setText(widgets.alertLabel, 'Sin avisos cerca')
    setText(widgets.alertName, '')
  }
  const age = Math.max(0, Math.round((Date.now() - state.ts) / 1000))
  setText(widgets.status, age > 10 ? 'Sin conexión con el móvil' : 'Conectado · hace ' + age + ' s')
  const key = state.alertLabel + '|' + state.alertName
  if (key !== lastAlertKey) {
    lastAlertKey = key
    if (key !== '|') buzz()
  }
}

function poll() {
  try {
    const { messageBuilder } = getApp()._options.globalData
    if (!messageBuilder) return
    messageBuilder.request({ method: 'GET_STATE', params: {} }).then((data) => {
      // El Side Service responde con { data: state } (ver app-side/index.js).
      const state = data && data.data ? data.data : data
      render(state)
    }).catch(() => {})
  } catch (e) {}
}

Page({
  onInit() {
    // La primera consulta se hace en build(), cuando los widgets existen.
  },
  build() {
    widgets.title = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0, y: 8, w: 320, h: 28, text: 'RADAR ALERTA', text_size: 20,
      color: 0x9aa8b8, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    widgets.speed = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0, y: 36, w: 320, h: 130, text: '--', text_size: 110,
      color: 0xffffff, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    widgets.unit = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0, y: 168, w: 320, h: 30, text: 'km/h  ·  Límite --', text_size: 22,
      color: 0xffffff, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    widgets.alertLabel = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 10, y: 210, w: 300, h: 36, text: 'Sin avisos cerca', text_size: 28,
      color: 0xffd60a, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    widgets.alertName = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 10, y: 248, w: 300, h: 30, text: '', text_size: 22,
      color: 0xffffff, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    widgets.status = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0, y: 330, w: 320, h: 28, text: 'Conectando…', text_size: 18,
      color: 0x9aa8b8, align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V
    })
    poll()
    timer = setInterval(poll, POLL_MS)
  },
  onDestroy() {
    if (timer) clearInterval(timer)
    timer = null
  }
})
