# Accesibilidad y uso móvil de la landing de Daniela

Se comparó la ficha pública de la versión `a73e4b6` con la versión corregida en el checkout local. La revisión se realizó el 21 de diciembre de 2026. Los resultados siguientes corresponden al alcance probado. No constituyen una certificación de conformidad ni una validación de hardware móvil.

## Problemas y evidencia de la corrección

| Recorrido | Hallazgo en la página publicada | Comprobación posterior |
| --- | --- | --- |
| Menú compacto | Al tabular fuera, el menú seguía abierto sobre el contenido en los tres motores. | El menú se cierra al salir con el foco, tocar fuera, cambiar al ancho de escritorio o pulsar Escape. Se conserva el regreso al botón mediante Escape. |
| Matriz | NVDA presentaba 20 botones conmutadores, repetía el taller y los puntos. Varias opciones parecían seleccionables a la vez. | Hay un grupo de opciones por taller. Tab recorre cuatro grupos, las flechas cambian de respuesta y el lector identifica la elección, su valor y su posición. |
| Refuerzo y cierre | El tutor anunciaba la expansión sin la pregunta. Tras validar la nota se anunciaba la decisión y se volvía a leer el panel completo. | Se anuncia la pregunta al desplegarla. La actualización separa progreso, verificación del criterio y nota. Al aprobar, el panel con foco es la única fuente del resumen. |
| Texto ampliado | A 320 px y texto al 150 %, WebKit y Firefox desbordaban Inicio, Nosotros e Instituciones en 50, 7 y 24 px. La ficha recortaba parte del título del diagnóstico y se superponían los controles superiores. | Se permite redistribuir títulos, acciones y cifras. La tabla del piloto conserva su desplazamiento interno. En la matriz estrecha los puntos se muestran sobre la fila. |
| Tacto | Los selectores de materia tenían 34 px de alto, el botón de repetir 36 px y algunas opciones de la matriz 42 px o menos. | Botones, resúmenes, celdas seleccionables y enlaces independientes comprobados en móvil alcanzan 44 × 44 px. Los campos de entrada usan un mínimo de 16 px de texto. |

## Lector de pantalla

Se ejecutó NVDA 2026.3 portátil en español en un escritorio de prueba de Windows con Chromium en primer plano. Se revisaron los mensajes generados por el propio lector, con salida de audio silenciada. Se usó automatización de teclado y foco para reproducir el recorrido. No se realizaron envíos desde el formulario ni se incluyeron registros de escritorio en el repositorio.

1. En **Con ayuda**, abrir el caso y pasar al taller 2. NVDA identificó el grupo y la opción «1 pista, 85 puntos», marcada, segunda de cinco.
2. Cambiar a **Sin pistas** con la flecha izquierda. Se anunciaron el 85 % de dominio y el 50 % de autonomía.
3. En **Apoyo combinado**, NVDA anunció la brecha prioritaria y el apoyo recomendado. Al revelar la ayuda se leyó la pregunta sobre el segundo término de la expresión.
4. Comprobar **Acierta con tres pistas** y **Resuelve y explica sin pistas**. Se distinguieron el avance con apoyo y el criterio verificado con 3,00 y aprobación pendiente. Tras la validación simulada se leyó el paso de 3,00 a 3,75 una vez.
5. En la solicitud vacía se identificaron el nombre como campo obligatorio, su estado inválido y la indicación para corregirlo.

## Regresión y repetición

- **REUSE**. No cambian las reglas de dominio o recuperación ni el receptor. Se reutilizan los vectores pedagógicos y las pruebas de la bandeja. No se envían formularios reales.
- **FOCAL**. Las cuatro pruebas añadidas en `tests/accesibilidad.spec.js` cubren la salida del menú, la matriz por teclado, el ciclo táctil de refuerzo y el tamaño de los controles con ampliación de texto.
- **INTEGRATION**. El menú y los estilos se comparten entre las nueve páginas. En el paquete generado pasaron 4 pruebas unitarias del receptor y 33 de navegador en Chromium, incluidos los controles de accesibilidad automatizados y 233 enlaces internos. En Firefox y WebKit pasaron, en cada motor, 17 pruebas de accesibilidad, experiencia y formulario con receptor simulado.

Los perfiles emulados de Pixel 7 e iPhone 13 cargaron Newsreader y Plus Jakarta Sans. Se comprobaron el flujo combinado, la validación de nota y el primer error del formulario. En anchos de 390, 844 y 320 px no hubo desbordamiento horizontal durante las tres etapas.

En un entorno con las dependencias del sitio y los navegadores de Playwright instalados, ejecutar en PowerShell desde la raíz del repositorio. Los comandos se ejecutan en serie porque comparten el servidor del paquete.

```powershell
npm run build
$env:CI = 'true'
npm test
npx playwright test --browser=firefox tests/accesibilidad.spec.js tests/experiencia.spec.js tests/form.spec.js
npx playwright test --browser=webkit tests/accesibilidad.spec.js tests/experiencia.spec.js tests/form.spec.js
```

## Validación pendiente en hardware

Durante la revisión no había un teléfono físico disponible. Los motores y perfiles móviles emulados permiten detectar problemas de disposición y eventos táctiles. No reproducen por completo el teclado del sistema, los gestos del lector o las barras dinámicas del navegador.

| Entorno pendiente | Prueba | Criterio de aceptación |
| --- | --- | --- |
| Android con Chrome y TalkBack | Explorar por deslizamiento, activar con doble toque, cambiar de taller y girar la pantalla. | El lector reconoce cada grupo y su selección. El foco permanece en el cambio, se anuncian los porcentajes y el menú deja libre la pantalla. |
| iPhone con Safari y VoiceOver | Recorrer encabezados y controles con el rotor, abrir el caso, revelar la pista y validar el cierre. | Se identifica el resultado de cada etapa y se distingue la nota recuperada. Se puede volver al mapa sin perder la selección del grupo. |
| Ambos teléfonos | Ampliar texto, cambiar de orientación, abrir el teclado, enviar el formulario vacío y corregir el primer campo. | Etiqueta, error y campo son accesibles. No se ocultan opciones bajo la cabecera. El error no envía la solicitud. |

Registrar modelo, sistema, navegador, lector, versión probada y resultado de cada paso. Usar únicamente datos ficticios.
