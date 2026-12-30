# Nova Eclipse

Juego de disparos vertical en pixel art con elementos roguelike. Mika, Vera y Nyx escoltan tres transportes. Cada rescate atraviesa cuatro sectores y termina con un Guardián. Al completar los tres rescates, el escuadrón puede entrar en supervivencia.

[Partida privada](https://nova-eclipse.ternovik.chatgpt.site/) · [Simulador](https://nova-eclipse.ternovik.chatgpt.site/#simulador) · [Animaciones](https://nova-eclipse.ternovik.chatgpt.site/animacion/)

## Trabajar en el PC

Usa Git y Node.js 20 o superior con npm. Si ya tienes la carpeta del repositorio, abre una terminal allí y ejecuta solo el último comando.

```sh
git clone https://github.com/AleReb/nova-eclipse.git
cd nova-eclipse
npm start
```

Abre [el juego local](http://127.0.0.1:4173/). Al guardar cambios, recarga la página. Detén el servidor con Ctrl+C. No hay paquetes que instalar ni compilación previa.

- El disparo es automático. Usa WASD, flechas o arrastra para desplazarte. P o Esc abre la pausa.
- Prueba los tres jefes, los eventos y el duelo doble en [el simulador local](http://127.0.0.1:4173/#simulador).
- Los récords y desbloqueos se guardan en cada navegador y dirección de juego. Git solo versiona el proyecto.

## Colaborar desde el PC y ChatGPT

Usa la rama `main` de `AleReb/nova-eclipse` como referencia compartida. Antes de empezar una tarea, guarda tus cambios locales y actualiza la rama. Usa una rama por mejora para que dos trabajos puedan avanzar a la vez.

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/guardian-balance
```

Después de editar, revisa el estado, añade los archivos que quieras incluir y publica la rama. Este ejemplo usa el archivo de combate.

```sh
npm test
git status
git add dist/battle.js
git commit -m "Tune guardian attack timing"
git push -u origin feature/guardian-balance
```

Abre una solicitud de cambios hacia `main` en GitHub. Desde ChatGPT puedes pedir una revisión de esa rama o una mejora adicional en otra rama. Los cambios que solo estén en el disco del PC quedan fuera del alcance de GitHub.

El sitio privado tiene un repositorio de despliegue separado. Subir cambios a GitHub no actualiza automáticamente la partida publicada. Para publicar una revisión, indica la rama o el commit que debe pasar a Sites.

## Mapa del código

| Ruta | Función |
| --- | --- |
| `dist/index.html` | Entrada del juego, bucle, entradas y audio |
| `dist/battle.js`, `dist/effects.js` | Guardianes, proyectiles y peligros de cada zona |
| `dist/expedition.js`, `dist/dispatch.js`, `dist/mission.js` | Relevo, simulador, objetivos y supervivencia |
| `dist/arsenal.js`, `dist/evolutions.js` | Mejoras acumulables y combinaciones de armas |
| `dist/ships.js`, `dist/wreck.js` | Naves, patrones de tiro y destrucción |
| `dist/pilot.js`, `dist/parts.js`, `dist/cockpit.js` | Movimiento, expresiones y daños en cabina |
| `dist/hud.js`, `dist/pixels.js`, `dist/plans.js` | Panel de vuelo, iconos y galería |
| `dist/pixels/`, `dist/capsules/` | Sprites y efectos de sonido |
| `tools/` | Servidor local, pruebas y utilidades de arte |

**Importante.** La carpeta `dist/` contiene el código fuente editable y los recursos originales del proyecto. Se mantiene bajo control de versiones.

## Verificación

Ejecuta `npm test` para las cinco suites de jugabilidad, animación y controles. Con el servidor activo, examina [las siluetas](http://127.0.0.1:4173/tools/test-portraits.html), [los cambios bruscos](http://127.0.0.1:4173/tools/test-portraits.html?stress) y [la comparación de cabinas](http://127.0.0.1:4173/animacion/).

La utilidad opcional `tools/bake-suit.cjs` necesita ImageMagick para regenerar sprites. Los sprites preparados ya vienen incluidos.

La referencia inicial de la versión jugable v29 es el commit `f40a1a1`. La configuración de publicación de Sites se conserva en `.openai/hosting.json`.
