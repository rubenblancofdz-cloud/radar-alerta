// Radar Alerta — Device App (reloj, Amazfit Bip 5, Zepp OS 2.0, API_LEVEL 2.0)
// ESQUELETO: no compilado ni probado en reloj real.
// Abre el canal Bluetooth con el Side Service usando MessageBuilder,
// tal como documenta Zepp en "MessageBuilder Bluetooth Communication".
// Los archivos ./shared/message.js y ./shared/device-polyfill.js NO se
// inventan aqui: se copian del ejemplo oficial ToDoList (ver shared/NOTA.md).
import './shared/device-polyfill'
import { MessageBuilder } from './shared/message'
import { getPackageInfo } from '@zos/app'
import * as ble from '@zos/ble'

App({
  globalData: {
    messageBuilder: null
  },
  onCreate(options) {
    // Establecer conexion Bluetooth con el Side Service.
    const { appId } = getPackageInfo()
    const messageBuilder = new MessageBuilder({ appId, appDevicePort: 20, appSidePort: 0, ble })
    this.globalData.messageBuilder = messageBuilder
    messageBuilder.connect()
  },
  onDestroy(options) {
    // Destruir la conexion al salir, para no dejar fugas de memoria.
    const { messageBuilder } = this.globalData
    if (messageBuilder) messageBuilder.disConnect()
  }
})
