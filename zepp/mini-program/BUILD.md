# Radar Alerta — Mini-app Zepp OS para Amazfit Bip 5 — Cómo compilarla y probarla

> Esqueleto, no una app ya compilada. No se ha probado en un Bip 5 real ni en el simulador en este entorno.

## Objetivo

- Reloj: **Amazfit Bip 5** — pantalla 320 × 380, Zepp OS 2.0, API_LEVEL 2.0.
- La mini-app muestra velocidad, límite y próximo radar, con datos del móvil (Radar Alerta v1.3, con servidor local — ver `../MERGE_CHECKLIST_v1.3.md`, punto 2).

## Requisitos

- Node.js 18+
- Zeus CLI: `npm i @zeppos/zeus-cli -g` y `zeus -v`
- Cuenta gratuita de desarrollador de Zepp (la misma con la que se entra en el simulador)
- Simulador de Zepp OS (desde la documentación de Zepp)
- Radar Alerta v1.3 en el móvil, con GPS activo, para probar con datos reales

## Pasos recomendados (no inventar atajos)

1. Generar un proyecto real con Zeus y copiar estos archivos encima, en lugar de confiar ciegamente en el `app.json` de este esqueleto:
   ```bash
   zeus create radar-alerta
   # elegir: Device App + Side Service (+ Settings App), API_LEVEL 2.0, target Bip 5 (320x380)
   ```
   El `app.json` que genera Zeus es el autoritativo: nombres de target, permisos y versión de API. El `app.json` de aquí es una plantilla con los valores correctos para Bip 5 (API 2.0, 320 × 380), pero hay que contrastarlo con el generado.
2. Copiar los archivos de comunicación del ejemplo oficial:
   - Ver `shared/NOTA.md`. Sin `message.js` / `message-side.js` del ejemplo ToDoList de la documentación de Zepp, el `MessageBuilder` de `app.js` y `app-side/index.js` no funciona.
3. Instalar dependencias y compilar:
   ```bash
   cd mini-program
   npm install
   zeus build
   ```
4. Probar en el simulador de Zepp OS:
   - Con el Side Service apuntando a `http://127.0.0.1:28193/state` no habrá datos reales en el simulador salvo que el servidor local esté corriendo. Para la primera prueba, el Side Service devuelve un estado de demostración si el servidor no responde (ver `app-side/index.js`): la pantalla debe mostrar velocidad de prueba y un radar de prueba.
   - Comprobar el retardo de consulta (2 s), la vibración al cambiar de aviso y que el texto cabe en 320 × 380 sin cortarse.
5. Instalar en el Bip 5 real:
   - Desde Zeus / con la cuenta de desarrollador, siguiendo el flujo de instalación en dispositivo real de la documentación de Zepp. No hay un “instalar APK en el reloj” como en Android: es un mini-programa que se instala a través de la app Zepp / Zeus.
   - Después, en el móvil, arrancar Radar Alerta v1.3 con GPS, abrir la mini-app en el reloj y comprobar la prueba 5 de `../MERGE_CHECKLIST_v1.3.md`.
6. Si se quiere publicar en la tienda de Zepp, hace falta revisión de Zepp. Para uso propio de Ruben no hace falta publicar.

## Qué falta antes de que esto funcione de verdad

1. El servidor local del móvil (v1.3, punto 2 del checklist). Sin él, el Side Service solo devuelve datos de demostración.
2. `Bridge.updateLive()` en el móvil (v1.3, punto 1). Hoy el HTML lo llama pero no existe en `MainActivity.java`.
3. Probar en el simulador y en el Bip 5 real, y ajustar: tamaño de letra en 320 × 380, la API de vibración exacta para API_LEVEL 2.0 (ver nota en `page/index.js`), y el intervalo de consulta (2 s es un equilibrio entre retardo y batería; 1 s gasta más).
