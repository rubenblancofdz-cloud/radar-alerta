# Merge checklist — Radar Alerta v1.3 (Zepp / Bip 5)

> NO aplicado en v1.1 / v1.2. Lista para aplicar cuando el agente de Android Auto termine, en una sola pasada, con pruebas en el Nothing Phone (2) + Bip 5 real.

## 1. `Bridge.updateLive()` — el hueco que hay hoy (prioridad alta)

- Hoy `radar-alerta.html` llama a `Android.updateLive(velocidad, limite, etiqueta, nombre, distancia)` en `pushLive()`, pero `MainActivity.java` **no tiene ese método**. La llamada cae en el `try/catch` y no hace nada.
- Añadir en `MainActivity.Bridge`:
  ```java
  @JavascriptInterface
  public void updateLive(int speed, int limit, String label, String name, int dist) {
      getSharedPreferences("radar_alerta_live", MODE_PRIVATE).edit()
          .putInt("speed", speed).putInt("limit", limit)
          .putString("alertLabel", label).putString("alertName", name)
          .putInt("alertDist", dist).putLong("ts", System.currentTimeMillis())
          .apply();
  }
  ```
- No cambiar la firma que ya usa el HTML. Verificar que `pushLive()` se llama en cada posición GPS y al limpiar el aviso (`_liveAlert = null` → `dist = -1`).

## 2. Servidor HTTP local `127.0.0.1:28193/state` (prioridad alta, imprescindible para la mini-app)

- Es el puente que necesita el Side Service de Zepp: una app de terceros no puede hablar directamente con la mini-app del reloj; el Side Service consulta por HTTP al móvil y se lo pasa al reloj por Bluetooth (patrón documentado en EUC Planet y en la documentación de Zepp).
- Implementar sin librerías externas, con `ServerSocket` en un hilo del `RadarService` (o de `MainActivity` mientras el GPS está activo):
  - `GET /state` → JSON: `{"speed":87,"limit":100,"alertLabel":"Radar fijo","alertName":"A-4 · Getafe","alertDist":420,"overspeed":false,"ts":1733930000000}`
  - Leer los valores de `SharedPreferences "radar_alerta_live"` (los que escribe `updateLive()`).
  - Solo `127.0.0.1`, sin exponerlo a la red. Cabecera `Content-Type: application/json`. Responder `503 {"error":"no_gps"}` si no hay datos recientes (> 10 s).
  - Arrancar con el servicio en segundo plano y parar al detener el GPS / cerrar la app. No dejarlo siempre encendido.
- Probar desde el móvil con `curl http://127.0.0.1:28193/state` (o desde el navegador) mientras Radar Alerta está con GPS activo.

## 3. Botón “Probar aviso en el reloj” (prioridad alta, 10 minutos)

- En Ajustes, añadir un botón que llame a `Android.notifyAlert("Radar fijo", "A-4 · Getafe a 500 m (prueba)")`.
- Motivo: la app Zepp solo muestra en *Administrar aplicaciones* las apps que ya han generado una notificación. Sin este botón, Ruben no puede activar Radar Alerta en Zepp hasta que le salte un radar real.
- El texto de prueba debe dejar claro que es una prueba, para no confundirlo con un aviso real.

## 4. Endurecer la notificación para Zepp (prioridad media)

- Hoy: canal `radar_alerts`, `IMPORTANCE_HIGH`, `setAutoCancel(true)`, mismo id `2` en cada aviso, sin patrón de vibración explícito ni categoría.
- Hacer:
  - Mantener el id `2` (sobrescribir evita 20 notificaciones acumuladas en el reloj) y el `setAutoCancel(true)`.
  - Título ≤ 30 caracteres, texto ≤ 60 caracteres. Hoy ya se cumple (`Radar fijo` / `A-4 · Getafe a 500 m`); no alargar los textos al añadir más datos.
  - Añadir `setCategory(Notification.CATEGORY_ALARM)` y `setVibrate(new long[]{0, 300, 100, 300})` en el builder.
  - **Trampa de Android:** los canales de notificación son inmutables una vez creados. Cambiar la vibración en el código no actualiza el canal ya creado en un móvil que ya instaló la v1.1. O se crea un canal nuevo (`radar_alerts_v2`) y se deja de usar el viejo, o se documenta que hay que borrar los datos de la app / reinstalar para que el cambio surta efecto.
  - Mantener el throttling actual (nuevo aviso solo si cambia la clave o pasan 30 s) para no spamear el reloj.

## 5. Tarjeta Zepp en Ajustes (prioridad baja)

- Añadir en la pestaña Ajustes una tarjeta “⌚ Amazfit Bip 5 — Zepp” con: estado (activado/desactivado), un botón que abra la app Zepp (`Android.openUrl` con el paquete de Zepp no es fiable; mejor texto + botón “Probar aviso en el reloj”), y un enlace al `README_ZEPP.md` de este repo.
- No intentar abrir los ajustes internos de Zepp por intent: no hay un intent público estable para “Alertas de aplicaciones”.

## 6. Qué NO tocar en v1.3

- No cambiar el formato de `notifyWatch()` ni de `pushLive()` en el HTML sin actualizar a la vez el `utils/protocol.js` de la mini-app: son el mismo contrato.
- No añadir dependencias de Zepp en la APK del móvil: el móvil no necesita el SDK de Zepp; el puente es HTTP local + Side Service.
- No prometer en la app que la mini-app está instalada: hasta que no esté en el reloj, la única vía real es la notificación.

## 7. Plan de pruebas (móvil Nothing Phone (2) + Bip 5 real)

1. Instalar v1.3, conceder notificaciones, activar *Alertas en smartwatch*.
2. Pulsar “Probar aviso en el reloj”: debe aparecer en el móvil y vibrar/mostrar en el Bip 5 en < 5 s.
3. En Zepp, comprobar que Radar Alerta ya sale en *Administrar aplicaciones* y está activada.
4. Conducir cerca de un radar conocido: aviso real en móvil + Bip 5, con la distancia correcta.
5. Con la mini-app instalada (cuando esté): abrirla en el reloj, arrancar GPS en el móvil, comprobar que la velocidad del reloj sigue a la del móvil con ≤ 2 s de retardo, y que al entrar en un radar el reloj vibra y cambia a rojo si hay exceso.
6. Cerrar la mini-app al bajar del coche y comprobar que las notificaciones siguen llegando.
