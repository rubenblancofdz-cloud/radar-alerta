# shared/ — archivos de comunicación (NO inventados aquí)

Los archivos `message.js`, `message-side.js` y `device-polyfill.js` que
importan `app.js` y `app-side/index.js` **no están en este esqueleto a propósito**:
contienen polyfills y la implementación de `MessageBuilder` sobre BLE, y
copiarlos mal sería peor que no tenerlos.

De dónde copiarlos (fuente oficial):

1. Documentación de Zepp OS: “MessageBuilder Bluetooth Communication”
   (`docs.zepp.com/docs/guides/best-practice/bluetooth-communication/`).
   Ahí está el ejemplo **ToDoList**, donde `/shared/message.js` encapsula
   toda la comunicación entre Device App y Side Service.
2. Al generar el proyecto con `zeus create`, la plantilla ya trae una
   carpeta `shared/` con esos archivos. Usa los de la plantilla para tu
   versión de Zeus / API_LEVEL 2.0.

Qué debe haber aquí antes de compilar:

- `shared/device-polyfill.js` — polyfills del entorno del reloj.
- `shared/message.js` — `MessageBuilder` del lado del reloj
  (constructor `new MessageBuilder({ appId, appDevicePort: 20, appSidePort: 0, ble })`,
  métodos `connect()`, `disConnect()`, `request()`, `on('call', …)`).
- `shared/message-side.js` — `MessageBuilder` del lado del Side Service
  (`listen()`, `on('request', …)`).

Si la versión de Zeus que usas ya trae `@zeppos/zml` o un `MessageBuilder`
distinto, adapta los imports de `app.js` y `app-side/index.js` a lo que
diga la documentación de esa versión. No intentes hacer funcionar este
esqueleto con un `MessageBuilder` inventado.
