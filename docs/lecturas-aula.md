# Lecturas de aula y decisiones con Daniela

Base de RuwaLanding `3f1c503`. El cambio busca explicar el fundamento, mostrar una decisión con datos ficticios y enlazar la experiencia pública que permite comprobarla. Se conservan los tres destinos, el modelo pedagógico, las fuentes y las salidas comerciales.

## Selección de pruebas previa al cambio

- **REUSE**. La lógica de la matriz, la evaluación y la política de recuperación permanecen intactas. Usar los valores de `assets/criterio.js` como referencia y los recorridos de `tests/experiencia.spec.js`. Sin datos de alumnos, pruebas de proveedor ni operaciones comerciales externas.
- **FOCAL**. En las tres lecturas y su índice comprobar coherencia entre cifras y gráficos, acceso por teclado, fuentes, ejemplos desplegables, disponibilidad sin scripts, navegación al caso correspondiente y presentación a 320 y 1440 píxeles.
- **INTEGRATION**. Cambia la lista de archivos públicos. Compilar y verificar las rutas, el menú, las citas, la lectura en móvil, la accesibilidad automatizada y los recorridos de contacto y experiencia contra el paquete estático. Revisar las páginas renderizadas con las fuentes del sitio.

## Qué puede comprobar el lector

| Lectura | Evidencia en el ejemplo | Decisión y destino |
| --- | --- | --- |
| [Pistas](../fundamentos/pistas.html) | Cuatro respuestas correctas con 0, 1, 2 y 2 pistas | Comparar dominio y autonomía en [la matriz](../productos/daniela.html#experiencia) y modificar la segunda evidencia. |
| [Tutoría](../fundamentos/tutoria.html) | Lectura de una gráfica y diálogo sobre la tasa de cambio | Probar el mismo tipo de pregunta en [el tutor de distributiva](../productos/daniela.html#tutor). |
| [Evaluación](../fundamentos/evidencia.html) | Comparación de dos plantas y cinco trayectorias de aula | Distinguir una intervención grupal, una necesidad de vocabulario y un caso pendiente. Contrastar con [el mapa de matemáticas](../productos/daniela.html#mapa). |

Se conservaron los [antecedentes bibliográficos](landing-daniela.md) y se revisaron dos referencias nuevas. [Chi et al. (2001)](https://onlinelibrary.wiley.com/doi/10.1207/s15516709cog2504_1) estudian tutorías entre personas. [Abedi y Lord (2001)](https://www.tandfonline.com/doi/abs/10.1207/S15324818AME1403_2) analizan la complejidad lingüística de problemas matemáticos en octavo. Los diálogos y la aplicación al caso de ciencias son propuestas editoriales de Ruwa. Ningún gráfico representa resultados de impacto del producto.

## Comprobación del enlace al mapa con carga lenta

En la validación pública de `9d2ed86`, una pulsación inmediata sobre «Sin evidencia» llegó antes de que el controlador del mapa estuviera activo. Al demorar la descarga de `criterio.js` se reprodujo la pérdida de la primera pulsación. El mismo recorrido funcionó al esperar a que terminara la descarga.

- **FOCAL**. Retener el módulo de la matriz hasta seleccionar el caso con teclado, comprobar la respuesta y confirmar que se conserva al habilitar el caso individual.
- **INTEGRATION**. El arranque de los controles se comparte con las nueve páginas. Verificar menú, mapa, práctica guiada, formulario, opciones sin scripts, enlaces, foco y accesibilidad con el paquete completo. Repetir en producción con solicitudes de lectura y envío de formulario simulado.

## Verificación local

- Con `npm run build` y `$env:CI='true'` seguido de `npm test` pasaron 4 pruebas de Node y 36 de navegador. El paquete se verificó en Chromium con 255 enlaces internos, correspondencia entre citas y nueve DOI, controles automatizados de accesibilidad, lectura sin JavaScript, teclado, formulario y experiencias.
- El primer ensayo detectó pérdida del foco al abrir un fragmento. Se corrigió la apertura inicial tras el salto nativo, se comprobó el foco de los dos títulos y se verificó que Tab llegue a la pregunta guiada.
- Pruebas adicionales en Chromium, Firefox y WebKit en escritorio con 12 anchos entre 320 y 1440 px. Sin desbordamientos observados en el índice y los tres artículos. Revisión visual de las gráficas, los ejemplos y la tabla. Las dimensiones móviles son simulaciones. Quedan fuera la prueba en dispositivo físico, una nueva lectura con NVDA y la revisión independiente por un especialista en educación.
- El cambio se limita al checkout de RuwaLanding. No se han enviado solicitudes reales ni modificado el motor de evaluación, los servicios de producción o el DNS.
