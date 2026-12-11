# Radar Alerta

Aplicación Android tipo Radarbot, gratis y sin anuncios, para Ruben.

**Versión actual: v1.6** — paquete `es.radaralerta.app`, versionCode 8, Android 7.0+

## Descargar

- **APK v1.6:** instala esta; actualiza a la v1.1 / v1.2 / v1.2.1 / v1.3 / v1.4 / v1.5 sin desinstalar (misma firma).
- También se conservan la v1.1 y la v1.2 en el historial.
- **v1.2.1 corrige la instalación:** la v1.2 no se instalaba en algunos móviles (Android decía "no compatible") porque su manifest no declaraba la versión de Android ni las pantallas/densidades; la v1.2.1 declara minSdk 24 / targetSdk 34 y todas las pantallas con cualquier densidad.

Instala la APK en el móvil, da permiso de ubicación, Bluetooth y notificaciones. El GPS se activa solo al abrir la app (el botón **Iniciar GPS** queda como reintento manual); luego pulsa **Actualizar ahora** con internet.

## Qué hace

- Velocímetro GPS con voz, límite de la vía y aviso si te pasas
- Radares fijos, de tramo, en túnel, de semáforo y cámaras de cinturón / móvil
- 32 radares incluidos de Madrid y alrededores, 12 puntos negros, 10 zonas escolares, 12 cámaras DGT cerca de Madrid
- Actualización automática cada 12 h: archivo `radares.json` de este repo + OpenStreetMap en directo (Overpass, `highway=speed_camera`) en 50 km
- Zonas escolares, velocidad media en radar de tramo, ruta con menos radares, filtro por sentido, radares solo en ruta
- Navegador GPS con asistente de carril (OSRM + OpenStreetMap), mapas actualizados (Leaflet / OSM), tráfico en directo DGT, tiempo en ruta y gasolineras baratas
- Cámaras de la DGT: acceso a las 2.343 cámaras publicadas por la DGT y otras administraciones
- Modo oscuro por defecto, Modo Coche, modo HUD, modo Moto, historial de viaje
- Arranque automático por Bluetooth, segundo plano con notificación persistente, alertas en smartwatch por notificación de Android
- Declaración de navegación para Android Auto (`automotive_app_desc`)
- **v1.2 — Android Auto real (Car App Library 1.7.0):** `RadarCarService` (categoría NAVIGATION, `minCarApiLevel` 1) con pantalla de navegación en la pantalla del coche: velocidad grande, límite, próxima alerta (radar / punto negro / escuela / tramo) con distancia, y acciones para abrir la app en el móvil y actualizar. La app del móvil escribe velocidad, límite y alerta en `SharedPreferences` (`radar_alerta_live`) y la pantalla del coche la lee cada 2 s. **No probado en un coche real**: la proyección no se ha verificado en una unidad de Android Auto y para publicar en Google Play como app de Auto sigue haciendo falta la revisión de Google.
- **v1.3 — Navegar con Google Maps:** en la pestaña Navegar, el botón «🗺️ Navegar con Google Maps» abre el destino en Google Maps (app o web) con navegación por voz; Radar Alerta sigue en segundo plano avisando de radares por notificación. El navegador interno OSRM con asistente de carril sigue intacto.
- **v1.3 — Todo por pestañas independientes:** 12 pestañas (Inicio, Mapa, Navegar, Radares, Puntos negros, Tráfico, Tiempo, Gasolineras, Cámaras DGT, Reloj, Historial, Ajustes), una función por pestaña, con barra desplazable horizontalmente. La velocidad, el límite, el asistente de carril y el mapa siguen siempre visibles arriba.
- **v1.6 — GPS automático al abrir + avisos ZBE:** el GPS se activa solo al abrir la app (una vez por apertura, sin registrar dos veces el seguimiento; si falla por permiso o por GPS apagado, no reintenta solo y queda el botón «Iniciar GPS»). Avisos de Zona de Bajas Emisiones: 5 zonas incluidas (Madrid ZBE interior M-30, Barcelona ZBE Rondes, Sevilla, Valencia y Bilbao, centro + radio orientativos), círculo morado en el mapa, aviso por voz y notificación a menos de 1.000 m del borde o dentro de la zona («revisa la etiqueta de tu vehículo»), nueva pestaña 🟣 ZBE (13 en total) con la lista y el resumen de restricciones por etiqueta, y ajuste «Avisos ZBE» en Ajustes, activado por defecto. Coordenadas y normas orientativas: hay que comprobar la norma vigente de cada ciudad.
- **v1.5 — Mapa arreglado (ya no pide API KEY):** el mapa en modo oscuro usaba teselas CARTO Dark (basemaps.cartocdn.com), que ahora exigen una API key y solo mostraban "API KEY REQUIRED" sobre teselas negras. Ahora el modo oscuro usa Esri World Dark Gray Base (server.arcgisonline.com, gratis, sin clave) y el modo claro sigue con OSM estándar (tile.openstreetmap.org). No era un fallo de OSRM: el enrutado de la v1.4 sigue igual.
- **v1.4 — OSRM arreglado (ya no da fallo de API):** la v1.3 usaba solo el servidor de demostración de OSRM (router.project-osrm.org), sin SLA y con límite/bloqueo desde el WebView. Ahora la ruta se pide: 1) desde Android con HttpURLConnection (puente nativo `Android.routeJson`, sin CORS ni origen file://), 2) por FOSSGIS (routing.openstreetmap.de, servidor público OSRM) y 3) por router.project-osrm.org de respaldo, con timeout de 10 s por intento y mensaje claro si fallan los dos. La geocodificación sigue con Nominatim (un intento) y si falla, Google Maps por texto. Google Maps sigue como segunda opción de navegación.
- **v1.3 — Botón de prueba en el reloj:** en la pestaña Reloj, «🔔 Probar aviso en el reloj» genera el primer aviso para que Radar Alerta aparezca en la lista de Zepp (Alertas de aplicaciones) del Amazfit Bip 5.

## Archivos

- `radar-alerta.html` — la app completa (WebView)
- `radares.json` — base de radares, puntos negros, escuelas y tramos que la app descarga al actualizarse
- `radar-alerta-1.6.apk` — APK firmada (debug) v1.6, con Car App Library, OSRM arreglado, mapa oscuro sin clave, GPS automático y avisos ZBE
- `radar-alerta-1.5.apk` — APK firmada (debug) v1.5, con Car App Library, OSRM arreglado y mapa oscuro sin clave
- `radar-alerta-1.4.apk` — APK firmada (debug) v1.4, con Car App Library y OSRM arreglado (FOSSGIS)
- `radar-alerta-1.3.apk` — APK firmada (debug) v1.3, con Car App Library y navegación con Google Maps
- `radar-alerta-1.2.1.apk` — APK firmada (debug) v1.2.1, con Car App Library
- `radar-alerta-1.2.apk` — APK firmada (debug) v1.2, con Car App Library (no se instalaba en algunos móviles; usa la 1.2.1)

## Compilar v1.6

- `build-1.4-manual.sh` — compilación manual (aapt2 + javac + R8 9.6.1 D8 + apksigner). Es el camino que funciona en esta máquina: Gradle no descarga dependencias aquí (el TLS de Java a través del proxy de salida falla; curl sí funciona), así que `resolve-deps.py` resuelve las 46 dependencias de Car App Library con curl a un repositorio local (`~/workspace/apk-build/local-maven/`).
- `build-1.2.sh` + `~/workspace/apk-build/radar-app-gradle/` — proyecto Gradle equivalente (AGP 8.2.2, Car App Library 1.7.0), conservado para compilar en una máquina donde Gradle funcione online.
- Notas de la compilación manual: d8 8.2.2 (build-tools 34.0.0) falla con NPE al dexar las clases de `androidx.car.app`; se usa D8 de R8 9.6.1 (`~/workspace/apk-build/r8/r8-9.6.1.jar`, descargado de Google Maven). Además hay que filtrar `module-info.class` de los jars y quitar `kotlin-stdlib-jdk7/jdk8` y `lifecycle-common-java8` (clases duplicadas en jars más nuevos), y pasar los `.class` explícitos a d8 (no acepta un directorio como entrada aquí).

## Fuentes

- DGT — Punto de Acceso Nacional, Radares fijos DATEX2 v3.7 (CC-BY)
- OpenStreetMap © colaboradores (ODbL) · Overpass API · OSRM · Nominatim
- DGT infocar.dgt.es/etraffic — tráfico en directo (DATEX2, cada 5 min)
- Open-Meteo (tiempo) · MITERD (carburantes)

## Aviso legal

Esta app avisa de radares fijos y puntos negros a partir de datos públicos (DGT / OSM). No detecta emisiones de radar ni inhibe nada. En España los detectores e inhibidores están prohibidos. Respeta siempre los límites y la señalización real: la base puede estar desactualizada o tener errores. No uses el móvil en la mano mientras conduces.

La proyección en la pantalla del coche con la librería oficial de Google (Car App Library) está incluida desde la v1.2; no se ha probado en un coche real y la revisión de Google Play sigue siendo necesaria para publicar como app de Auto.
