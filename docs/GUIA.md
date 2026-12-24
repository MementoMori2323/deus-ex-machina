# Deus Ex Machina — Guía completa

> Un entorno visual en vivo que reacciona a lo que **Claude Code está haciendo de verdad**: pensar, usar herramientas, lanzar subagentes, pedir permiso, compactar su contexto o terminar un turno.

---

## Índice

1. [Qué es](#1-qué-es)
2. [Cómo funciona por dentro](#2-cómo-funciona-por-dentro)
3. [Requisitos](#3-requisitos)
4. [Instalación en Windows](#4-instalación-en-windows)
5. [Instalación en macOS y Linux](#5-instalación-en-macos-y-linux)
6. [Uso diario](#6-uso-diario)
7. [Qué significa cada estado](#7-qué-significa-cada-estado)
8. [La interfaz, elemento por elemento](#8-la-interfaz-elemento-por-elemento)
9. [Configuración](#9-configuración)
10. [Instalación manual sin el sistema de plugins](#10-instalación-manual-sin-el-sistema-de-plugins)
11. [Solución de problemas](#11-solución-de-problemas)
12. [Privacidad y seguridad](#12-privacidad-y-seguridad)
13. [Estructura del repositorio](#13-estructura-del-repositorio)
14. [API del puente](#14-api-del-puente)
15. [Desarrollo y tests](#15-desarrollo-y-tests)
16. [Limitaciones conocidas](#16-limitaciones-conocidas)
17. [Guion para una demo](#17-guion-para-una-demo)
18. [Preguntas frecuentes](#18-preguntas-frecuentes)

---

## 1. Qué es

Deus Ex Machina es una escena animada (partículas, anillos y líneas de energía dibujadas en `<canvas>`) cuyo estado lo decide **Claude Code en tiempo real**. Cada vez que Claude recibe un prompt, llama a una herramienta, lanza un subagente, se queda esperando tu permiso, compacta el contexto o termina, la escena cambia de forma, color y ritmo.

Tiene dos modos, y la insignia de la esquina superior derecha siempre dice cuál está activo:

| Insignia | Significado |
|---|---|
| **En vivo** (punto verde) | Está recibiendo eventos reales de Claude Code a través del puente local. |
| **Simulado** (punto gris) | No hay puente o lleva 60 s sin señal: la página reproduce un ciclo de demostración. |

Nada de lo que ves en modo **En vivo** es inventado: las burbujas de herramientas muestran la llamada real (`Edit · auth.ts`, `Bash · npm test`), el anillo exterior es el uso real de contexto y las planetas son subagentes o sesiones que existen.

---

## 2. Cómo funciona por dentro

```
┌─────────────┐   hooks    ┌──────────────┐  POST /hook  ┌──────────────────┐  SSE /events  ┌────────────────┐
│ Claude Code │ ─────────▶ │ hooks/send.js│ ───────────▶ │ bridge/server.js │ ────────────▶ │ web/index.html │
└─────────────┘  (stdin)   └──────────────┘  127.0.0.1   └──────────────────┘   127.0.0.1   └────────────────┘
                            nunca bloquea                  máquina de estados                 escena en canvas
                            autoarranca el puente          lee el transcript
```

1. **Hooks de Claude Code.** Claude Code ejecuta un comando en cada evento de su ciclo de vida y le pasa un JSON por la entrada estándar (sesión, carpeta, herramienta, argumentos, ruta del transcript…). El plugin registra `hooks/send.js` para 11 eventos (ver [`hooks/hooks.json`](../hooks/hooks.json)).
2. **`hooks/send.js`** lee ese JSON y lo reenvía al puente, cifrado con tu clave, con un `POST` a `http://127.0.0.1:7777/hook`. Está diseñado para no interferir nunca con Claude:
   - no escribe nada en stdout (algunos hooks devuelven su stdout a Claude);
   - corta la conexión a los 0,8 s y se cierra solo a los 2,5 s pase lo que pase;
   - siempre termina con código 0;
   - si el puente no está corriendo, lo arranca en segundo plano y reintenta una vez.
3. **`bridge/server.js`** es un servidor HTTP sin dependencias que:
   - mantiene una máquina de estados por sesión de Claude Code;
   - lee las últimas líneas del transcript (`.jsonl`) para calcular el uso de contexto;
   - sirve la página en `/` y le envía cada cambio por **Server-Sent Events** en `/events`, más un latido cada 20 s.
4. **`web/index.html`** es la escena. Cuando la sirve el puente, se conecta sola a `/events`; `web/build.js` la monta con los archivos de `web/css` y `web/js` cada vez que se abre. Con `npm run build` sale en un solo archivo que se abre suelto, en modo demo.

---

## 3. Requisitos

| Requisito | Versión | Para qué |
|---|---|---|
| [Claude Code](https://code.claude.com) | reciente (con soporte de plugins y hooks) | la fuente de los eventos |
| [Node.js](https://nodejs.org) | 18 o superior | ejecutar el hook y el puente |
| Git | cualquiera | clonar el repo (en Windows, Claude Code ya lo necesita) |
| Un navegador moderno | Chrome, Edge, Firefox, Safari | ver la escena |

No hay que instalar paquetes de npm: el proyecto no tiene dependencias.

---

## 4. Instalación en Windows

Todo en **PowerShell**.

### 4.1. Instalar Node y Git (si no los tienes)

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
```

Cierra y vuelve a abrir PowerShell, y comprueba:

```powershell
node -v    # debe mostrar v18 o superior
git --version
```

### 4.2. Clonar el repositorio

```powershell
cd $HOME
git clone https://github.com/MementoMori2323/deus-ex-machina.git
```

> Si el repo es privado, Git abrirá una ventana para iniciar sesión en GitHub.
> Mientras el trabajo no esté fusionado en `main`, añade la rama: `git clone -b claude/dreamy-hypatia-3krc7h …`

### 4.3. Opción A — Probarlo en una sola sesión

```powershell
cd C:\ruta\de\tu\proyecto
claude --plugin-dir "$HOME\deus-ex-machina"
```

### 4.4. Opción B — Instalarlo de forma permanente

Dentro de Claude Code:

```
/plugin marketplace add C:\Users\TU_USUARIO\deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
```

A partir de ahí se activa en todas tus sesiones sin flags extra.

### 4.5. Abrir la escena

Escribe **`/deus`** en Claude Code. Arranca el puente si hace falta y abre **http://127.0.0.1:7777** en tu navegador. Escríbele algo a Claude: la insignia pasa a **En vivo**. En el chat aparece además otro enlace, por si quieres abrirla en un navegador distinto; sirve una vez y durante diez minutos.

> Si otro plugin también tiene un comando `/deus`, usa el nombre completo: `/deus-ex-machina:deus`.

---

## 5. Instalación en macOS y Linux

```bash
git clone https://github.com/MementoMori2323/deus-ex-machina.git ~/deus-ex-machina

# una sola sesión
claude --plugin-dir ~/deus-ex-machina

# o permanente, dentro de Claude Code
/plugin marketplace add ~/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
```

Directamente desde GitHub (cuando esté en `main`):

```
/plugin marketplace add MementoMori2323/deus-ex-machina
/plugin install deus-ex-machina@deus-ex-machina
```

Luego escribe **`/deus`** en Claude Code la primera vez. Después, en el mismo navegador, basta con abrir **http://127.0.0.1:7777**.

---

## 6. Uso diario

1. Abre Claude Code como siempre.
2. Escribe **`/deus`**: arranca el puente si no está corriendo y abre la escena en tu navegador. Déjala en una pestaña, en un segundo monitor o en **modo ambiente** (tecla `A`, pantalla completa).
3. Trabaja. La escena sigue a Claude sola.

Fuera de Claude Code, lo mismo se hace con `npm run open` desde la carpeta del repo.

### Actualizar el plugin

Cuando haya cambios nuevos en `main` (por ejemplo, tras fusionar un PR), dentro de Claude Code:

```
/plugin marketplace update deus-ex-machina
```

Si un comando nuevo (como `/deus`) no aparece, reinstálalo con `/plugin install deus-ex-machina@deus-ex-machina` y reinicia Claude Code. Si lo instalaste desde una carpeta local, haz antes `git pull` en esa carpeta.

Después **reinicia Claude Code y escribe `/deus` una vez**: sustituye el puente anterior si seguía corriendo y le da a tu navegador la clave. Las sesiones que ya estaban abiertas siguen con el hook antiguo hasta que las reinicies.

### Arrancar el puente a mano (opcional)

No hace falta: el primer evento lo arranca. Pero si quieres ver un registro de cada evento (útil para depurar o para una demo):

```powershell
cd $HOME\deus-ex-machina
npm start
```

Salida típica:

```
10:42:01 UserPromptSubmit   mi-proyecto
10:42:03 PreToolUse         mi-proyecto Read · page.tsx
10:42:04 PostToolUse        mi-proyecto
10:42:05 PreToolUse         mi-proyecto Edit · auth.ts
10:42:09 Stop               mi-proyecto
```

### Detener el puente

- Si lo arrancaste tú: `Ctrl+C` en esa ventana.
- Si lo arrancó el hook (va en segundo plano):
  - Windows: `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object CommandLine -like '*server.js*' | ForEach-Object { Stop-Process -Id $_.ProcessId }`
  - macOS/Linux: `pkill -f bridge/server.js`

### Atajos de teclado en la página

| Tecla | Acción |
|---|---|
| `1`–`6` | Forzar un estado (útil para enseñar cada uno) |
| `7` | Ver un `/clear` en la demo |
| `8` | Ver una herramienta que falla en la demo |
| `Espacio` | Activar/pausar el ciclo de demo |
| `A` | Modo ambiente (pantalla completa) |
| `C` | Activar/desactivar el modo cine |
| `R` | Repetir el último turno (otra vez para cortarlo) |
| `S` | Activar/desactivar el ahorro (30 fps) |
| `P` | Fijar la sesión que ves, o volver a seguir la más reciente |
| `T` | Cambiar de tema (hay 25; en modo ambiente aparecen las miniaturas) |
| `Esc` o clic | Salir del modo ambiente |

---

## 7. Qué significa cada estado

| # | Escena | Color | Hook(s) que lo activan | Qué está pasando |
|---|---|---|---|---|
| 1 | ○ **Quiet** — Reposo | azul tenue | `SessionStart`, `Notification` (inactivo), 12 s después de `Stop` | Claude espera un prompt. Partículas a la deriva. |
| 2 | ◎ **Deep focus** — Pensando | violeta | `UserPromptSubmit`, 1,5 s después de `PostToolUse`, `SessionStart` tras compactar | Claude razona. Anillos que respiran y partículas en órbita. |
| 3 | ≋ **Flow** — Usando herramientas | naranja | `PreToolUse` | Claude lee, busca, edita o ejecuta. Líneas de energía y una burbuja con la llamada real. |
| 4 | ✓ **Clarity** — Completo | verde agua | `Stop` | El turno terminó. Todo se asienta y un pulso marca el cierre. |
| 5 | ! **Alert** — Te necesita | ámbar | `Notification` de permiso, `PermissionRequest`, `StopFailure` | Claude espera tu permiso, o el turno se detuvo por un error de la API. Todo vibra en ámbar hasta que respondes. |
| 6 | ◉ **Compacting** — Compactando | cian | `PreCompact` | Claude resume su contexto. Todo colapsa hacia un núcleo. |

Una **herramienta que falla** (`PostToolUseFailure`) no es un estado: la escena da una sacudida roja de un segundo, la estrella de esa llamada se rompe y queda como una cruz, y la frase de abajo dice cuál fue. Claude sigue solo, así que no tienes que hacer nada.

### Variante Ultracode (fuego)

Cuando la sesión tiene **Ultracode** activo, todos los estados pasan a su versión "en llamas":

| Estado | En Ultracode |
|---|---|
| Todos | Suelo de llamas, paleta hacia el fuego, movimiento un 35 % más rápido, badge **ULTRACODE** y brillo rojo alrededor |
| Pensando | Anillos calientes que sueltan chispas en espiral |
| Herramientas | Chispas disparadas en la dirección del flujo |
| Subagentes | Planetas y contador de agentes en la cabecera (`· 5 agents`) |
| Te necesita | Brasas que suben rápido y llamas que parpadean |
| Completo | Explosión de chispas desde el centro |
| Compactando | Las brasas caen hacia el núcleo |

Se enciende y se apaga sola: el puente lee en el transcript de la sesión la marca que deja Claude Code cuando Ultracode está activo, da igual si lo activaste con `/effort ultracode` o arrancando con `claude --effort ultracode`. No hay que activar nada en la página.

**Comprobar que se detecta:**

1. En Claude Code escribe `/effort ultracode on`.
2. Escríbele cualquier cosa a Claude, para que llegue un evento.
3. Abre **http://127.0.0.1:7777/#state** y busca `"ultra": true`.

Si sale `"ultra": false`, mira [Ultracode no se activa](#ultracode-no-se-activa).

### Subagentes y sesiones paralelas

- Cada subagente es un **planeta que orbita a Claude** (hasta 8 visibles), con el nombre de su tarea y lo que está haciendo ahora.
- El color del planeta es su estado: morado piensa, naranja usa herramientas, ámbar espera tu permiso, verde terminó.
- Las **lunas** son sus últimas herramientas, con los mismos colores que las estrellas; en rojo, las que fallaron. El planeta crece cuanto más trabaja.
- Pasa el cursor o tócalo para ver su tipo, cuántas herramientas lleva y cuánto tiempo.
- Al terminar, cae hacia el centro: su resultado vuelve a Claude. Los que van en segundo plano siguen aunque acabe el turno.
- Si tienes **varias sesiones abiertas**, la más reciente controla la escena y las demás son planetas con anillo. Para quedarte en una, elígela con los botones de debajo de la escena, haz clic en su planeta o pulsa `P`; la insignia dirá *fija*. Aguanta un `/clear` y dura hasta que esa sesión se cierre. Si otra necesita tu permiso, su planeta se pone ámbar y, con los **Avisos** encendidos, te llega una notificación.

### Etiquetas de las burbujas de herramientas

| Herramienta | Ejemplo de burbuja |
|---|---|
| Read / Edit / Write / MultiEdit | `Edit · auth.ts` (solo el nombre del archivo) |
| Bash | `Bash · Run tests` (descripción o primera línea del comando) |
| Grep / Glob | `Grep · "useAuth"` |
| WebSearch | `WebSearch · react 19 hooks` |
| WebFetch | `WebFetch · docs.github.com` (solo el dominio) |
| Task / Agent | `Task · explore codebase` |
| MCP | `github · get_issue` |

Las etiquetas se cortan a 40 caracteres.

---

## 8. La interfaz, elemento por elemento

| Elemento | Dónde | Qué muestra |
|---|---|---|
| Nombre del estado | arriba a la izquierda | Glifo + nombre + descripción |
| `Contexto 42% · mi-proyecto` | bajo el nombre | Uso de contexto y carpeta de la sesión activa |
| Insignia | arriba a la derecha | **En vivo** / **Simulado** |
| Anillo exterior | alrededor de la escena | Uso de contexto; se vuelve ámbar por encima del 75 % |
| Constelación | círculo interior | Cada herramienta del turno es una estrella, en orden y con el color de su tipo; parpadea mientras corre y queda como una cruz roja si falla. Se ven las últimas 48. Pasa el cursor, tócala o usa `←` `→` para ver qué fue y cuánto tardó; las lentas son más grandes |
| Recuento | bajo la escena | Cuántas herramientas de cada tipo lleva el turno |
| Burbujas | suben desde abajo | Herramientas reales, avisos y palabras de "pensando" |
| Frase inferior | abajo | Qué está haciendo Claude: `Editando auth.ts`, `Ejecutando los tests`… |
| Modo ambiente | botón grande bajo la escena, o `A` | Pantalla completa. Los textos crecen con el monitor, para leerlos de lejos |
| Barra de historial | bajo la escena | Los últimos 45 s de estados, con sus colores |
| Resumen del turno | bajo la escena; a la derecha en modo ambiente | Al terminar: si pasaron los últimos tests (y si cambió algo después), los archivos cambiados con sus líneas y lo que falló sin resolverse. Se queda hasta el siguiente turno. No cuenta los archivos cambiados con comandos de terminal |
| Resumen de los subagentes | modo ambiente, a la izquierda | Al terminar: lo que hizo cada uno, sus herramientas y su tiempo. Con los comentarios encendidos, también la primera línea de su informe. Hace falta una ventana de más de 900 px de ancho |
| Final del turno | sola | Cada herramienta manda su luz al centro y cada tema remata a su manera con los colores del turno, en orden: Cosmos estalla en una galaxia, Cyberpunk vuelve a encender la ciudad, Océano trae una ballena de luces, en la Discoteca Clawd se lanza sobre el público, en Chef el turno entero acaba en una hamburguesa gigante… |
| Constelación de la sesión | sola, a los lados | Cada turno terminado deja una estrella, con el color del tipo de herramienta que más usó y más grande cuantas más hubo. Cada siete forman una figura y caben cuatro; al empezar la quinta se apaga la más antigua. Solo se guarda en la memoria del puente, así que aguanta si recargas la página |
| `/clear` | sola | Lo que dejó la conversación, constelación incluida, sale volando y el anillo del contexto se vacía. Tecla `7` para verla en la demo |
| Repetir el turno | botón bajo la escena o `R` | Vuelve a representar el último turno terminado en 7 a 30 segundos, con el tema que tengas puesto. `Esc` o un toque lo corta. Si Claude te necesita mientras tanto, se corta solo y vuelve al directo |
| Guardar en vídeo | botón bajo la escena | Repite el turno y lo graba (16:9 en el ordenador, 9:16 en el móvil). Se graba en tu navegador y no se sube a ningún sitio. Deja la pestaña a la vista mientras graba. En el vídeo salen el proyecto, los archivos, los comandos y los comentarios de Claude: apaga **Comentarios** si no los quieres, y revísalo antes de compartirlo |
| Demo y ajustes | sección plegada, abajo | Forzar un estado a mano, ciclo de demo, y agentes y contexto de la demo (en vivo los controla Claude) |
| Comentarios | botón | Lo que Claude va escribiendo mientras trabaja: en modo ambiente, el último sale en la franja negra de abajo, como un subtítulo; en la página, sobre la escena, con todo el turno debajo. La página te pregunta la primera vez y recuerda tu respuesta; hasta que digas que sí, el puente no lee ese texto |
| Avisos | botón | Notificación del sistema si Claude pide permiso, el turno se detiene por un error de la API o termina uno de 30 s o más. Solo cuando no estás mirando la página. Apagados por defecto |
| Sesiones abiertas | botones bajo la escena, si hay más de una | Seguir la más reciente o quedarte en una. El punto de color es su estado |
| Ver los 25 temas | botón bajo los temas | La página enseña seis; este botón saca los demás |
| Elegir cuáles ver | botón junto a los temas | Oculta los temas que no quieras: salen de la lista y `T` los salta. Se recuerda en ese navegador |
| Tema | miniaturas, `T`, o el nombre en la URL (`#cyberpunk`, `#ocean`, `#atlas`, `#ink`, `#terminal`, `#machina`, `#train`, `#board`, `#clawd`, `#disco`, `#chef`, `#glass`, `#forest`, `#arcade`, `#storm`, `#origami`, `#magic`, `#silk`, `#samurai`, `#egypt`, `#lab`, `#vinyl`, `#dragon`, `#swarm`) | Cambia el mundo entero, no solo los colores. **Cosmos**: el de siempre. **Cyberpunk**: núcleo hexagonal sobre una ciudad de neón. **Océano**: una medusa entre corrientes. **Atlas**: un mapa antiguo en papel claro; cada herramienta dibuja un tramo de una isla que es distinta en cada turno, y una serpiente marina pide permiso. **Tinta**: pinceladas que se secan. **Terminal**: todo con caracteres; si te necesita, lo pregunta con letras gigantes. **Machina**: autómata barroco con engranajes. **Tren nocturno**: una locomotora cruza una laguna y cada herramienta le engancha un vagón de su color, más largo cuanto más tarda; la luna crece con el contexto, un semáforo rojo pide permiso, compactar es un túnel y el turno acaba en la estación. **Panel de salidas**: un tablero de letras que giran, con el estado en grande y una fila por herramienta y por subagente; en reposo da la hora. **Clawd**: la mascota de Claude Code en su cuarto, de noche; se cambia de gorro según la herramienta, salta sobre los papeles al compactar y levanta un cartel cuando te necesita. **Discoteca**: Clawd pincha en un club lleno de Clawditos; cada herramienta es uno más en la pista, con su gorro y su baldosa de color, y los subagentes bailan en plataformas colgantes. El anillo de la bola de espejos es el contexto; si te necesita, la música se para y todos te miran. **Chef**: Clawd lleva la cocina de un restaurante y cada herramienta es una capa más de una hamburguesa, doce en cada una: lechuga si lee, queso si edita, carne si ejecuta, cebolla si va a la web, beicon si delega y huevo si es otra cosa. Mientras está en curso se hace en la sartén, y si falla sale quemada. El reloj de la campana es el contexto; si te necesita, baja una comanda con la pregunta. **Vitral**: un rosetón que se ilumina pieza a pieza con cada herramienta. **Bosque**: un árbol que crece durante el turno, con una hoja por herramienta; la luz del bosque cambia con cada estado. **Arcade**: una nave de 8 bits. **Tormenta**: un huracán con un rayo por herramienta. **Origami**: una grulla que se pliega y se despliega. **Hechicería**: un libro de conjuros entre velas flotantes. **Seda**: una polilla tejedora en una caverna de campanas. **Samurái**: un ronin ante la luna, con un tajo por herramienta. **Egipto**: un ojo de oro en una tumba. **Laboratorio**: algo vivo en un matraz. **Vinilo**: un disco con una pista de color por herramienta. **Dragón**: dormido sobre su tesoro, con una llamarada por herramienta. **Enjambre**: una cara gigante hecha de miles de máquinas. La página recuerda tu elección |
| Ahorro | botón o `S` | Limita la escena a 30 fps, para gastar menos batería o dejar libre la tarjeta gráfica. Apagado por defecto |
| Cine | botón o `C` | Cámara que se mueve y se acerca a los subagentes y a los permisos, profundidad y, en modo ambiente, bandas negras, subtítulos y títulos. La cámara se queda quieta si tu sistema pide menos movimiento |
| ES / EN | arriba a la derecha | Idioma de la interfaz |

La página respeta `prefers-reduced-motion`, se pausa cuando la pestaña no está visible y va tan nítida y fluida como permita tu pantalla. Tras un minuto en reposo sin que la toques baja a 30 fps, y vuelve en cuanto pasa algo. Si un tema no llega a 30 fps en tu equipo, baja su nitidez poco a poco.

---

## 9. Configuración

Variables de entorno. Defínelas **antes** de lanzar `claude` (el hook las hereda y se las pasa al puente cuando lo arranca) o antes de `npm start`.

| Variable | Por defecto | Descripción |
|---|---|---|
| `DEUS_PORT` | `7777` | Puerto del puente. Debe ser el mismo para el hook y el servidor. |
| `DEUS_CONTEXT_WINDOW` | automático | Fuerza los tokens que equivalen al 100 % del anillo (`400k`, `1M`…). Normalmente no hace falta: se deduce del modelo y de tus ajustes. |
| `DEUS_HOST` | `127.0.0.1` | Interfaz donde escucha el puente. No la cambies salvo que sepas lo que haces. |
| `DEUS_NO_AUTOSTART` | — | Si existe, el hook no arranca el puente; tendrás que hacerlo tú. |
| `DEUS_QUIET` | — | Si existe, el puente no imprime el registro de eventos. |

**PowerShell (solo para esa ventana):**

```powershell
$env:DEUS_CONTEXT_WINDOW = "1000000"
claude
```

**PowerShell (permanente para tu usuario):**

```powershell
[Environment]::SetEnvironmentVariable("DEUS_CONTEXT_WINDOW", "1000000", "User")
```

**macOS/Linux:**

```bash
export DEUS_CONTEXT_WINDOW=1000000
```

> Si cambias una variable con el puente ya corriendo, detenlo (ver [sección 6](#6-uso-diario)) para que el siguiente evento lo arranque con la configuración nueva.

---

## 10. Instalación manual sin el sistema de plugins

Si prefieres no usar plugins, añade los hooks a tu configuración de usuario:

- Windows: `%USERPROFILE%\.claude\settings.json`
- macOS/Linux: `~/.claude/settings.json`

Usa barras normales `/` en la ruta, también en Windows:

```json
{
  "hooks": {
    "SessionStart":       [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "UserPromptSubmit":   [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5, "async": true }] }],
    "PreToolUse":         [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "PostToolUse":        [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5, "async": true }] }],
    "PostToolUseFailure": [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5, "async": true }] }],
    "PermissionRequest":  [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "Notification":       [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "SubagentStart":      [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "SubagentStop":       [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "Stop":               [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "PreCompact":         [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "PostCompact":        [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "StopFailure":        [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "Interrupt":          [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "PostModelSwitch":    [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }],
    "SessionEnd":         [{ "hooks": [{ "type": "command", "command": "node C:/Users/TU_USUARIO/deus-ex-machina/hooks/send.js", "timeout": 5 }] }]
  }
}
```

Si tu `settings.json` ya tiene otras claves u otros hooks, **combínalos**: no reemplaces el archivo entero. Reinicia Claude Code y comprueba con `/hooks`.

---

## 11. Solución de problemas

### La insignia sigue en "Simulado"

1. Abre **http://127.0.0.1:7777/health**.
   - Si dice `ok`, el puente funciona: recarga la página.
   - Si no carga, el puente no está corriendo: lánzalo con `npm start` y lee el error.
2. ¿Abriste la página desde el puente (`http://127.0.0.1:7777`) y no como archivo (`file:///…/index.html`)? Solo la versión servida por el puente se conecta en vivo.
3. Si la página dice que el navegador no tiene la clave de tu puente, escribe **`/deus`** en Claude Code: la abre con un enlace que se la da. El enlace sirve una vez y durante diez minutos. En el chat deja otro igual, para abrirla en un navegador distinto.
4. Mira **http://127.0.0.1:7777/#state**. Si muestra `"wait": true`, el puente funciona pero aún no ha recibido ningún evento de Claude Code (ver el punto siguiente).

### No llegan eventos de Claude Code

1. Dentro de Claude Code escribe `/hooks` y comprueba que aparecen entradas de deus-ex-machina.
2. Dentro de Claude Code escribe `/plugin` y comprueba que el plugin está instalado y **activado**.
3. Comprueba que `node` está en el PATH de la terminal desde la que lanzas `claude`: `node -v`.
4. Lanza el puente a mano con `npm start` y escribe un prompt: deberías ver `UserPromptSubmit` en el registro.
5. Prueba el hook sin Claude:
   ```powershell
   '{"session_id":"prueba","cwd":"C:/demo","hook_event_name":"UserPromptSubmit"}' | node hooks/send.js
   ```
   La escena debería pasar a *Deep focus* con `· demo`.

### "Puerto en uso" o el puente no arranca

Otro programa, o el puente de otro usuario del equipo, usa el 7777. `/deus` lo comprueba y te avisa; lo que haya recibido va cifrado y no puede leerlo. Elige otro puerto (para el hook y el puente a la vez):

```powershell
$env:DEUS_PORT = "7788"
claude
```

y escribe `/deus`.

### El anillo de contexto marca de más o de menos

- **Ejecuta `/deus-context` una vez** (en la terminal). Conecta el anillo al porcentaje exacto que calcula Claude Code, a través de tu status line, que seguirá viéndose igual. Compruébalo en http://127.0.0.1:7777/#state: debe aparecer `"ctxExact": true`. Para deshacerlo, `/deus-context off`.
- **En la app** (sin status line) escribe `/context` una vez en la sesión: el puente lee ahí la ventana real y ajusta el anillo. Repítelo si cambias de modelo o usas `/autocompact`.
- Sin ninguno de los dos, el puente deduce la ventana. El 100 % es la **ventana de autocompactación**, igual que en Claude Code: 400k por defecto en los modelos actuales de 1M (en sesiones en la nube, 1M). Ejecuta `/autocompact` y compara con el segundo número de la escena (`95k / 400k`).
- Si no coinciden, seguramente usas `claude --autocompact …`, que el puente no puede ver: pon el mismo valor en `DEUS_CONTEXT_WINDOW`.
- Si acabas de actualizar el plugin, ejecuta `/deus`: sustituye el puente antiguo que siguiera abierto.
- Un guion (`—`) significa que aún no hay dato: sesión nueva o recién compactada, hasta la siguiente respuesta.

### Windows Firewall pregunta por Node.js

Puedes pulsar **Cancelar**. El puente solo escucha en `127.0.0.1` (tu propia máquina) y no necesita acceso a la red.

### La escena sigue en ámbar después de responder a un permiso

**Si dijiste que no**, se quita sola: al momento o, si lo pedía un subagente, con lo siguiente que haga.

**Si dijiste que sí**, Claude Code no avisa. El puente lo nota gracias a la status line, así que necesitas `/deus-context` (solo terminal) y que tu status line no use `refreshInterval`. Sin eso, el ámbar dura hasta que termina la herramienta.

### Algunos estados no aparecen nunca

`SubagentStart`, `PostToolUseFailure`, `PermissionRequest` y el campo `notification_type` existen solo en versiones recientes de Claude Code. En versiones anteriores esas animaciones concretas no se activan, pero el resto funciona: los subagentes se detectan igualmente por la herramienta `Task`/`Agent`. Actualiza Claude Code para tenerlo todo.

### Ultracode no se activa

Si con Ultracode activo y después de un prompt `http://127.0.0.1:7777/#state` sigue mostrando `"ultra": false`, tu versión de Claude Code lo registra de una forma que el puente aún no reconoce. Abre un issue con lo que muestra `/#state` y tu versión (`claude --version`).

### La escena va lenta

La página reduce partículas sola si detecta caídas de fotogramas. También puedes encender **Ahorro** o cerrar otras pestañas pesadas.

---

## 12. Privacidad y seguridad

- **Todo es local.** El puente escucha solo en `127.0.0.1`; ningún otro equipo de tu red puede verlo, y no envía nada a internet.
- **La repetición vive en memoria.** El puente guarda los pasos del último turno (estados, nombres de archivos y comandos, y los comentarios de Claude si los tienes encendidos), nunca tus mensajes ni la salida de las herramientas, y se borran al cerrarlo.
- **Sin datos externos.** La página no carga nada de otros servidores (las tipografías van dentro) y no hay analítica.
- **Tus prompts no se muestran ni se guardan.** El puente recibe el payload del hook, pero solo usa el tipo de evento, la herramienta y sus argumentos resumidos (nombre de archivo, patrón, dominio…). Nada de tu actividad se escribe en disco.
- **Tu clave.** El puente solo habla con quien tiene tu clave, que se crea sola en `~/.claude/deus-ex-machina/bridge.key` y que otros usuarios del equipo no pueden leer. El hook cifra cada evento con ella (AES-256-GCM), así que un programa que ocupe el puerto no puede leer nada, y cada evento vale una sola vez. La página recibe otra clave, derivada de la primera, con la que puede mirar y elegir la sesión, pero no enviar ni descifrar eventos. Qué protege y qué no: [SECURITY.md](../SECURITY.md).
- **Protección frente a webs maliciosas.** El puente rechaza (`403`) lo que le mande cualquier página que no sea la suya, también las de otros programas en `localhost`, para que no puedan falsear estados ni encender los comentarios. Tampoco responde a peticiones dirigidas a un dominio ajeno, para que una web no pueda leer tu actividad haciendo que su dominio apunte a tu equipo.
- **No puede alterar a Claude.** El hook no escribe en stdout, siempre sale con código 0 y tiene límites de tiempo cortos: no puede bloquear, aprobar ni denegar acciones.
- **Lectura del transcript.** El puente lee el final del archivo `.jsonl` de la sesión y se queda solo con cifras: tokens, modelo, ventana de contexto, versión y si Ultracode está activo. Mientras hay una herramienta en marcha, busca además si su resultado ya está en las últimas líneas, para saber que terminó cuando ningún hook lo dice; el resultado no lo guarda. No abre las transcripciones de los subagentes. Lo que escribe Claude solo lo extrae si enciendes **Comentarios**, y al apagarlos lo borra. Más en [PRIVACY.md](../PRIVACY.md).

> Ojo en demos: las burbujas muestran nombres de archivos, comandos y búsquedas reales. Si vas a compartir pantalla, trabaja en un proyecto que puedas enseñar.

---

## 13. Estructura del repositorio

```
deus-ex-machina/
├── .claude-plugin/
│   ├── plugin.json          # manifiesto del plugin de Claude Code
│   └── marketplace.json     # permite instalarlo con /plugin marketplace add
├── hooks/
│   ├── hooks.json           # qué eventos escucha el plugin
│   └── send.js              # relé hook → puente (nunca bloquea, autoarranca el puente)
├── bridge/
│   ├── server.js            # puente: máquina de estados + SSE + sirve la página
│   ├── key.js               # tu clave: cifra los eventos y decide qué puede hacer cada cliente
│   └── context.js           # uso de contexto, leído del transcript
├── commands/
│   ├── deus.md              # comando /deus: arranca el puente y abre la escena
│   └── deus-context.md      # comando /deus-context: el porcentaje exacto de contexto
├── scripts/
│   ├── open.js              # lógica de /deus y de `npm run open`
│   ├── context.js           # lógica de /deus-context: envuelve tu status line y la restaura
│   ├── statusline.js        # la envoltura: muestra tu status line y avisa al puente
│   └── relay.js             # instala y renueva la copia de esa envoltura
├── web/
│   ├── index.html           # el esqueleto de la página
│   ├── build.js             # junta los archivos en una sola página
│   ├── css/                 # estilos, tipografías y miniaturas
│   ├── js/                  # la escena, por partes
│   │   └── themes/          # un archivo por tema
│   └── fonts-LICENSE.txt    # licencias de las tipografías
├── test/
│   ├── bridge.test.js       # tests de extremo a extremo (node:test)
│   └── page.test.js         # la página y los temas
├── docs/
│   ├── GUIA.md              # este documento
│   ├── REFERENCE.md         # referencia en inglés
│   ├── THEMES.md            # cómo hacer un tema (en inglés)
│   └── theme-template.js    # plantilla de un tema
├── .github/workflows/ci.yml # tests en Windows, macOS y Linux; publica la demo y las versiones
├── package.json             # scripts npm (start, test); sin dependencias
├── README.md
├── CHANGELOG.md             # qué cambió en cada versión
├── CONTRIBUTING.md          # cómo colaborar
├── PRIVACY.md               # qué lee, qué conserva y qué no hace
├── SECURITY.md              # qué protege, qué no y cómo avisar de una vulnerabilidad
└── LICENSE                  # MIT
```

---

## 14. API del puente

Todas las rutas en `http://127.0.0.1:7777`. La clave va en la cabecera `x-deus-key`, nunca en la dirección. Sin ella responden `401`, y `403` si la clave no tiene ese permiso.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | La página, con `window.DEUS_BRIDGE` inyectado para que se conecte en vivo. No contiene datos ni pide clave |
| `GET` | `/events` | Flujo SSE: un mensaje por cambio, más un latido cada 20 s. Clave `page` o `read`. Con `?comments=1`, solo `page`, se leen y envían también los comentarios de Claude |
| `GET` | `/state` | El estado actual en JSON (útil para depurar o para otras integraciones). Clave `page` o `read` |
| `GET` | `/replay` | Los pasos del último turno terminado, para repetirlo (`404` si aún no hay ninguno). Clave `page` o `read`. Con `?comments=1`, solo `page`, incluye los comentarios, si están encendidos |
| `GET` | `/health` | Responde `ok`. Con `x-deus-nonce` demuestra además que tiene tu clave |
| `POST` | `/hook` | Recibe el JSON de un hook de Claude Code, cifrado con tu clave por `hooks/send.js`; responde `204` |
| `POST` | `/status` | Lo mismo, con las cifras de la línea de estado |
| `POST` | `/key` | Cambia el enlace de `/deus` por la clave `page`, una sola vez |
| `POST` | `/pin` | `{"id": "…"}` fija la escena en esa sesión; `{"id": null}` vuelve a seguir la más reciente. Clave `page` |

### Formato del estado

```json
{
  "ts": 1795824743395,
  "st": 2,
  "ctx": 0.42,
  "agents": [1, 3],
  "proj": "mi-proyecto",
  "sessions": 2,
  "tool": "Edit · auth.ts",
  "note": "Permission needed",
  "say": "Claude needs your permission to use Bash",
  "wait": true
}
```

| Campo | Tipo | Siempre | Significado |
|---|---|---|---|
| `ts` | número | sí | Marca de tiempo (ms) |
| `st` | 0–5 | sí | Estado principal: 0 reposo, 1 pensando, 2 herramientas, 3 completo, 4 atención, 5 compactando |
| `agents` | número[] | sí | Estados de hasta 3 subagentes u otras sesiones (formato antiguo) |
| `crew` | objeto[] | no | Hasta 8 planetas: `id`, `st`, `name`, `type`, `act`, `calls`, `n`, `ms` y `ses` si es otra sesión |
| `ctx` | 0–1 | si se conoce | Uso de contexto |
| `proj` | texto | con sesión | Nombre de la carpeta de trabajo |
| `sessions` | número | con sesión | Sesiones de Claude Code activas |
| `open` | objeto[] | con sesión | Sesiones abiertas: `id`, `name`, `st`, `on` si es la de la escena y `ask` si espera tu permiso |
| `pin` | sí/no | con sesión | Si la escena está fija en esa sesión |
| `tool` | texto | solo en ese evento | Burbuja de herramienta |
| `note` | texto | solo en ese evento | Burbuja de aviso (ámbar; roja si una herramienta falló) |
| `say` | texto | solo en ese evento | Frase inferior |
| `wait` | `true` | sin sesiones | Conectado, pero esperando a Claude Code |

Cualquier otra herramienta tuya puede escuchar `/events` o consultar `/state` para reaccionar a Claude: un LED, una tira de luces, un widget de escritorio… `node scripts/open.js key` imprime la clave `read`, que solo permite mirar:

```bash
curl -H "x-deus-key: $(node scripts/open.js key)" http://127.0.0.1:7777/state
```

### Ciclo de vida de una sesión en el puente

- Se crea con el primer evento que llega con su `session_id`.
- Se elimina con `SessionEnd` o, si cierras la terminal de golpe, unos segundos después de que desaparezca el proceso de Claude Code. Mientras siga abierto se queda, aunque lleve horas esperando un permiso. En versiones de Claude Code que no dicen cuál es su proceso (`CLAUDE_PID`), se elimina tras 30 minutos sin eventos.
- Si el puente arranca con un turno a medias, lo sigue desde la siguiente herramienta. Lo anterior no se recupera: haría falta guardar tu actividad en disco o leer la conversación.
- `Stop` → *Completo*, y 12 s después → *Reposo* si no pasó nada más.
- `PostToolUse` → *Pensando* 1,5 s después si no queda otra herramienta en marcha.
- `PostToolUseFailure` → igual, con la sacudida roja y la cruz en esa llamada.
- Una herramienta que bloquea una regla o a la que dices que no no lanza ninguno de los dos: el puente ve su resultado en el transcript y la da por terminada.
- Los hooks pueden llegar desordenados. Cada uno lleva la hora a la que se lanzó, y el puente descarta o recoloca los que llegan tarde.

---

## 15. Desarrollo y tests

```bash
npm test       # todos los tests, sin dependencias
npm start      # puente en primer plano con registro
npm run open   # lo mismo que /deus
```

Los tests arrancan el puente en un puerto aleatorio, le envían eventos reales a través de `hooks/send.js` y comprueban, entre otras cosas:

1. que sin sesiones responde `wait: true`;
2. el ciclo completo: inicio → pensando → subagente → herramienta del subagente → permiso → compactación (con caída del contexto) → fin → cierre de sesión;
3. que `/events` emite por SSE y que la página se sirve en modo puente;
4. que solo acepta peticiones de su propia página, no de otras webs;
5. que el hook sale limpio aunque el puente esté caído;
6. que `/deus` (`scripts/open.js`) arranca el puente si está caído y devuelve la URL;
7. que sin tu clave no se puede leer el puente ni enviarle eventos, y que un evento no vale dos veces;
8. que los hooks que llegan tarde, desordenados o a la vez no dejan la escena en un estado equivocado.

### Simular eventos a mano

```bash
echo '{"session_id":"demo","cwd":"/x/demo","hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"npm test"}}' | node hooks/send.js
```

Eventos útiles para probar: `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`, `PreCompact`, `Notification` (con `"notification_type":"permission_prompt"`), `SubagentStart`/`SubagentStop` (con `"agent_id"`), `SessionEnd`.

### Modificar la escena

Está en `web/js`, y basta con recargar la página para ver los cambios:

- `state.js` — los 6 estados (nombre, glifo, color, estela, duración en demo).
- `words.js` — todos los textos, en español e inglés.
- `scene.js` — el motor de dibujo y el tema Cosmos; `o.frame()` mezcla las fuerzas de cada estado según su peso.
- `live.js` — cómo se aplica un mensaje del puente.
- `themes/` — un archivo por tema.

### Añadir o quitar un tema

Cada tema es un archivo de `web/js/themes` que llama a `theme()` con su nombre, sus colores y sus dibujos. Para hacer uno, copia la plantilla `docs/theme-template.js` a esa carpeta, cambia el nombre y las funciones, y recarga: aparece al final de la lista. [THEMES.md](THEMES.md) (en inglés) explica cada campo. Los nombres de las funciones no se pueden repetir entre temas. Si borras un archivo, ese tema desaparece y los demás siguen igual, aunque al actualizar el plugin vuelve. Para no verlo nunca, ocúltalo desde la página con **Elegir cuáles ver**.

---

## 16. Limitaciones conocidas

- **Cada cambio se prueba en Windows, macOS y Linux** con tests automáticos. En WSL aún no está comprobado.
- **Sin `/deus-context`, la ventana de contexto se deduce:** los tokens son los reales, pero la ventana sale del modelo, tus ajustes y el entorno. No ve `--autocompact`, los ajustes administrados por tu organización ni las ampliaciones puntuales que hace Claude Code.
- **Solo se ve una sesión principal** (la más reciente o la que fijes); las demás aparecen como planetas con anillo, hasta 8 planetas en total.
- **Varios permisos a la vez:** se ve el último que se pidió, y al responderlo el ámbar puede quitarse aunque quede otro pendiente. En Claude Code los tienes todos.
- **Eventos recientes:** algunos hooks (ver [sección 11](#algunos-estados-no-aparecen-nunca)) dependen de la versión de Claude Code.
- **El tiempo de "pensar" no se mide directamente:** Claude Code no emite un evento al empezar a escribir la respuesta, así que *Pensando* cubre todo el tiempo entre herramientas.

---

## 17. Guion para una demo

1. **Prepara** un proyecto pequeño con un test que falle y algo que se pueda pedir en un solo prompt.
2. Arranca el puente con `npm start` en una ventana visible (el registro impresiona) y abre la escena con **`/deus`**; ponla en **modo ambiente** en otra pantalla.
3. Enseña primero el **modo Simulado** 10 segundos: "esto es la demo".
4. Pide a Claude: *"Arregla el test que falla y explícame el cambio"*. Señala:
   - el paso a **En vivo** y a *Deep focus* al enviar el prompt;
   - las burbujas reales `Read`, `Grep`, `Edit`, `Bash · npm test`;
   - el ámbar si pide permiso para ejecutar algo;
   - el pulso verde de *Clarity* al terminar.
5. Pide algo con **subagentes** (*"Usa un agente para explorar el repo y otro para revisar los tests"*) para que aparezcan los planetas.
6. Ejecuta `/compact` para enseñar el colapso de *Compacting* y cómo el anillo de contexto se vacía.
7. Activa **Ultracode** (`/effort ultracode on`) y pide una tarea grande (*"Audita la seguridad del repo y verifica cada hallazgo"*): la escena se enciende en fuego, aparecen muchos subagentes con su contador y al terminar estalla en chispas.
8. Cierra con la idea: **un canal de estado de Claude, local y tuyo (`/events`), del que esta escena es solo un ejemplo.**

---

## 18. Preguntas frecuentes

**¿Consume tokens o afecta al rendimiento de Claude?**
No. Los hooks no añaden nada a la conversación, y cada uno tarda unos milisegundos.

**¿Funciona con la app de escritorio o con Claude en la web?**
En la app de escritorio, sí con las sesiones de **Claude Code** que corren en tu equipo: usan los mismos hooks. No con el chat normal, que no tiene hooks, ni con las sesiones en la nube, que corren en otra máquina. La página abierta sola funciona en modo demo.

**¿Puedo verlo desde el móvil u otro equipo?**
No por defecto, por seguridad. Si lo necesitas y entiendes el riesgo, puedes arrancar el puente con `DEUS_HOST=0.0.0.0` y abrirlo desde el otro equipo por su dirección IP (por nombre lo rechaza): copia el enlace que imprime `npm start` y cambia la dirección por la IP. Hace falta ese enlace para entrar, pero la conexión no va cifrada, así que quien pueda espiar tu red podría ver los nombres de archivos y comandos.

**¿Interfiere con otros hooks que ya tengo?**
No. Claude Code ejecuta todos los hooks registrados para un evento; este solo observa.

**¿Cómo lo actualizo?**
`/plugin marketplace update deus-ex-machina` dentro de Claude Code; después reinícialo y escribe `/deus` una vez (ver [Actualizar el plugin](#actualizar-el-plugin)).

**¿Cómo lo desinstalo?**
`/plugin uninstall deus-ex-machina@deus-ex-machina` dentro de Claude Code (o quita las entradas de `settings.json` si lo instalaste a mano), detén el puente y borra la carpeta.

---

*Concepto: Abe · Licencia MIT*
