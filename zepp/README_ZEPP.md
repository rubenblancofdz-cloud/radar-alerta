# Radar Alerta + Zepp — Amazfit Bip 5

Guía para Ruben. Tu reloj es un **Amazfit Bip 5**: pantalla de 1,91" (320 × 380), **Zepp OS 2.0**, Bluetooth 5.2/BLE y GPS propio.

Eso es buena noticia: el Bip 5 sí admite mini-aplicaciones de Zepp OS. Los Bip antiguos (Bip original, Bip Lite, Bip S, Bip U / U Pro) usan un sistema propietario (RTOS) en el que no se pueden instalar apps de terceros, así que en esos solo funcionan las notificaciones. En el Bip 5 funcionan las dos cosas: notificaciones ya, y mini-app después.

> Estado: esto es una investigación + preparación, no una app ya probada en un Bip 5 real. La parte de notificaciones (Nivel 1) se puede probar hoy con la v1.1. La mini-app (Nivel 2) es un esqueleto en `mini-program/` que aún necesita el servidor del móvil (v1.3) y probarse en el simulador y en tu reloj.

## Nivel 1 — Avisos en el Bip 5 por notificación (ya funciona, solo hay que configurarlo)

### Cómo funciona

Lo que se muestra en el reloj es lo mismo que se ve en la barra de notificaciones del teléfono, y solo aparece en el reloj a medida que aparece en el teléfono. Es decir: Radar Alerta crea una notificación en el móvil y la app Zepp la refleja en el Bip 5 por Bluetooth.

Radar Alerta ya hace eso: cada aviso crea una notificación Android de importancia alta, canal `radar_alerts`, con título corto (por ejemplo, `Radar fijo`) y texto corto (por ejemplo, `A-4 · Getafe a 500 m`). El título y el texto cortos son justo lo que necesita Zepp para que se lea bien en una pantalla de 320 × 380.

### Configuración paso a paso

1. **En el móvil, en Radar Alerta:** Ajustes → *Alertas en smartwatch* → **Activadas** → Guardar ajustes. Y deja *Segundo plano* en **Activado**, para que los avisos sigan llegando aunque cambies de app.
2. **En el móvil, en la app Zepp:** Perfil → Mis dispositivos → **Amazfit Bip 5** → Notificaciones y recordatorios → **Alertas de aplicaciones**.
3. Da a Zepp el **acceso a las notificaciones** cuando te lo pida (es el permiso de Android “Acceso a notificaciones”).
4. Activa **Alertas de aplicaciones**.
5. Toca **Administrar aplicaciones** y activa **Radar Alerta**.
   - Ojo: la app Zepp no muestra una lista prellenada con todas las apps del móvil. Solo aparecen las aplicaciones que ya han generado notificaciones. Si Radar Alerta no sale en la lista, primero tiene que generar una notificación: conduce cerca de un radar conocido con el GPS activo, o espera a la v1.3, que traerá un botón **“Probar aviso en el reloj”** justo para esto.
6. **En el reloj:** quita el modo **No molestar** y deja la vibración activada. Desliza hacia arriba en la esfera para ver el historial de notificaciones.
7. **En el móvil, deja a Zepp en segundo plano:** en Android, Zepp no debe estar restringida por batería. Déjala sin restricción de batería y, si tu móvil lo ofrece, bloquéala en “Aplicaciones recientes” para que no se cierre. Lo mismo para Radar Alerta. Sin Bluetooth no hay espejo: ten el Bluetooth activado y el Bip 5 emparejado.

### La suscripción de Zepp

Tu suscripción de Zepp (19,99 €/año, cancelada, termina el 14 dic 2026) **no afecta a esto**. Las alertas de aplicaciones son una función básica y gratuita de la app Zepp. La suscripción es para otras funciones de pago; cancelarla no desactiva las notificaciones ni el emparejamiento.

### Cómo probar un aviso

1. En el coche, abre Radar Alerta, pulsa **Iniciar GPS** y deja *Segundo plano* activado.
2. Acércate a un radar conocido de la base (por ejemplo, A-4 en Getafe) a menos de 800 m.
3. Debe vibrar el Bip 5 y mostrarse `Radar fijo — A-4 · Getafe a 500 m` (la distancia real variará).
4. Si no vibra, mira la barra de notificaciones del móvil: si ahí tampoco aparece la notificación, el problema está en Radar Alerta / Android, no en Zepp. Si aparece en el móvil pero no en el reloj, el problema está en Zepp / Bluetooth (ver abajo).

### Si no llegan las notificaciones

| Síntoma | Qué mirar |
|---|---|
| No aparece nada ni en el móvil | Radar Alerta: GPS activo, *Alertas en smartwatch* activadas, permiso de notificaciones concedido a Radar Alerta, y un radar cerca en tu sentido y en tu ruta (si tienes activado “solo en ruta”). |
| Aparece en el móvil, no en el reloj | Zepp: Alertas de aplicaciones activadas, Radar Alerta marcada en *Administrar aplicaciones*, acceso a notificaciones concedido a Zepp, Bluetooth activado, reloj emparejado, No molestar desactivado. |
| Llegaban y dejaron de llegar | Zepp cerrada por el sistema: quita la restricción de batería a Zepp, vuelve a abrirla, y revisa que no se haya revocado el acceso a notificaciones tras una actualización de Android. Reinicia el móvil y abre Zepp. |
| Llegan tarde | Es normal un pequeño retardo por Bluetooth. Si es de muchos segundos, revisa que Zepp esté en segundo plano y que el móvil no esté en ahorro de batería. |
| Radar Alerta no sale en *Administrar aplicaciones* | Normal hasta que genere su primera notificación. Genera un aviso real, o usa el botón de prueba de la v1.3. |

## Nivel 2 — Mini-app Zepp OS para el Bip 5 (preparada, no instalada aún)

### Qué mostraría

Una pantalla en el reloj, grande y legible, con:

- Velocidad actual en grande (por ejemplo, `87 km/h`)
- Límite de la vía (`Límite 100`)
- Próximo aviso: tipo, nombre y distancia (por ejemplo, `Radar fijo — A-4 · Getafe — 420 m`)
- Si vas por encima del límite, la velocidad en rojo + vibración
- Estado de conexión con el móvil y hora de la última actualización

No es un velocímetro con GPS del reloj: usa el GPS del móvil, que es el que ya calcula Radar Alerta. El GPS del Bip 5 sirve para sus entrenamientos, no para esto.

### Cómo funciona por dentro (arquitectura)

Una mini-app de Zepp OS tiene tres partes, y es importante entenderlo porque explica por qué hace falta trabajo en el móvil:

1. **Device App** (en el reloj): la pantalla. Pide datos y los muestra.
2. **Side Service** (dentro de la app Zepp, en el móvil): hace de puente. Puede hacer peticiones HTTP.
3. **Settings App** (opcional, en la app Zepp): ajustes.

La comunicación entre el reloj y el Side Service va por Bluetooth, con la librería ZML (`MessageBuilder`): el reloj hace `request()` y el Side Service responde en `onRequest`; el Side Service puede llamar al reloj con `call()`.

Lo clave: **una app de terceros del móvil no puede hablar directamente con la mini-app del reloj**. Lo que se hace en estos casos (es el patrón documentado con ejemplos reales) es que la app del móvil levante un **servidor HTTP local** (solo en el propio móvil, `http://127.0.0.1:28193/state`) que sirve el estado en JSON, y el Side Service lo consulta cada 1–2 segundos y se lo pasa al reloj por Bluetooth. El reloj, por tanto, no recibe un “push” instantáneo: consulta (polling). Con 2 segundos de intervalo el retardo es aceptable para un aviso de radar.

Eso significa que la mini-app sola no basta: hace falta la v1.3 del móvil con ese servidor local. Sin él, la mini-app solo puede mostrar datos de prueba.

### Qué hay preparado en `mini-program/`

- `app.json` — manifiesto del proyecto (nombre, versión, API_LEVEL 2.0 para Bip 5, pantalla 320 × 380, permisos).
- `app.js` — Device App: abre el canal Bluetooth con `MessageBuilder` al crear la app y lo cierra al destruirla.
- `page/index.js` — la pantalla: velocidad, límite, próximo radar, distancia, estado. Pide el estado cada 2 segundos y vibra cuando cambia el aviso.
- `app-side/index.js` — Side Service: escucha al reloj, pide `http://127.0.0.1:28193/state` al móvil y devuelve el JSON. Si el servidor no responde, devuelve el último estado conocido o un estado de demostración.
- `setting/index.js` — ajustes mínimos (distancia de aviso) en la app Zepp.
- `utils/protocol.js` — el formato JSON compartido entre móvil y reloj (claves, ejemplo y validación).
- `shared/NOTA.md` — qué archivos de comunicación hay que copiar del ejemplo oficial de Zepp (no se inventan: `message.js` / `message-side.js` vienen del ejemplo ToDoList de la documentación).
- `package.json` y `BUILD.md` — cómo generar el proyecto con Zeus, compilarlo, probarlo en el simulador y qué falta para instalarlo en tu Bip 5.

**No está compilado ni probado en un Bip 5 real.** Para eso hacen falta: Node.js 18+ y el Zeus CLI, una cuenta gratuita de desarrollador de Zepp, el simulador de Zepp OS, y después instalarlo en el reloj desde esa cuenta. Los pasos están en `BUILD.md`.

### Límites honestos de la mini-app

- No puede leer directamente los datos de Radar Alerta: necesita el servidor local del móvil (v1.3).
- No es tiempo real al milisegundo: consulta cada 2 segundos, así que un aviso puede tardar hasta 2 segundos en aparecer en el reloj. Las notificaciones del Nivel 1 siguen siendo el aviso más rápido.
- No funciona sin el móvil cerca y con Bluetooth: si te alejas del móvil, el reloj se queda con el último dato y marca “Sin conexión”.
- Consume más batería del reloj que solo recibir notificaciones, porque la pantalla y el Bluetooth están activos mientras la mini-app está abierta. Ciérrala al bajar del coche.
- No lleva mapas, ni GPS propio para radares, ni avisos si la app del móvil no está corriendo con el GPS activo.
- La tienda de Zepp OS no es Google Play: publicar ahí requiere cuenta de desarrollador y revisión de Zepp. Para uso propio basta con instalarla desde Zeus con tu cuenta.

## Nivel 3 — Qué NO es posible

- **App nativa en un Bip original / Lite / S / U / U Pro:** no. Esos relojes usan un sistema propietario (RTOS) sin tienda de mini-apps de Zepp OS y sin posibilidad de instalar apps de terceros. En ellos, solo notificaciones (Nivel 1). No es tu caso: tienes un Bip 5.
- **Que el reloj detecte radares solo, sin el móvil:** no. El Bip 5 no tiene la base de radares ni el GPS de navegación de Radar Alerta; todo el cálculo se hace en el móvil.
- **Que Radar Alerta hable por Bluetooth directamente con el reloj sin pasar por Zepp:** no, no con la API oficial. El canal oficial es Zepp app ↔ reloj. Por eso el puente es el Side Service + servidor local.
- **Wear OS / Google Play en el reloj:** no. El Bip 5 no usa Wear OS; las apps van por la tienda de Zepp.

## Resumen para ti

| Opción | Para qué sirve | Estado |
|---|---|---|
| Notificaciones Zepp (Nivel 1) | Que el Bip 5 vibre y muestre cada aviso de radar | Listo en v1.1, solo falta configurarlo como arriba |
| Mini-app Zepp OS (Nivel 2) | Ver velocidad, límite y próximo radar en vivo en la muñeca | Esqueleto preparado en `mini-program/`; falta el servidor del móvil (v1.3) y probarlo en tu Bip 5 |
| Sin móvil | Nada de lo anterior | No posible |

## Pregunta que ya no hace falta

El modelo exacto ya está confirmado: **Amazfit Bip 5**. Si algún día cambias de reloj, dinos el modelo, porque en un Bip 6 (Zepp OS 4.5, 390 × 450) la mini-app habría que recompilarla para esa pantalla y API, y en un Bip antiguo no habría mini-app.
