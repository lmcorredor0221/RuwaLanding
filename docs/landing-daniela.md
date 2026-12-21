# Evolución de la landing de Daniela

El [caso individual interactivo](experiencias-aprendizaje.md) amplía el mapa con la matriz, las opciones de refuerzo y la comprobación del cierre.

Revisión local del 21 de diciembre de 2026 en `RuwaLanding`. Base `87f10e0`. Implementación `d99689027e6a44c71a70a69c015f8a0542337d93` en `codex/ruwa-daniela-fundamentos`. El lote se limita a la landing y a su recepción comercial. La aplicación académica y sus bases permanecen fuera del alcance.

## Qué cambió para cada visitante

| Recorrido | Capacidad conservada | Cambio verificable |
| --- | --- | --- |
| [Inicio](../index.html) | Lema, tres asignaturas, dos modos, repetición, voz de Daniela, animación y piloto | La lectura inmediata y la pregunta siguiente distinguen ayuda y autonomía. Las fuentes de la portada ahora están en los artículos. |
| [Daniela](../productos/daniela.html) | Diseño, práctica, evaluación, límites, ingreso, piloto y demo | El mapa ejemplifica error común, acierto con ayuda, nueva comprobación y falta de evidencia. El ejemplo se lee sin JavaScript. |
| [Instituciones](../para-instituciones.html) | Piloto de seis semanas, segmentos y anclas de piloto y medición | Tabla navegable por teclado y criterios para decidir si continuar, ajustar o detener. |
| [Nosotros](../nosotros.html) | Origen, misión, visión y cinco valores | Logo adaptable y conexión con el método editorial. |
| [Solicitud](../solicitar-demo.html) | Sesión de 30 minutos, cuatro campos requeridos y contexto opcional | El botón de la misma página lleva al formulario. El éxito requiere un registro confirmado. Hay contacto manual sin JavaScript o sin servicio. |
| [Fundamentos](../fundamentos/index.html) | Identidad, navegación y llamadas a la acción comunes | Tres artículos con citas enlazadas, ejemplos, límites y regreso al producto o al piloto. |

Las cinco rutas iniciales conservan todos sus identificadores HTML. Los tres DOI antes presentes en Inicio se trasladaron a las lecturas. La visita a Daniela y la solicitud conservan destinos diferentes. Los ejemplos recrean decisiones pedagógicas y no consumen datos de la aplicación.

## Pruebas ejecutadas

- **FOCAL**. La nueva función afecta la captación. Cuatro pruebas de Node cubren validación, estados HTTP, protección frente a ráfagas, duplicados y fallo del aviso. El aviso de prueba fallido genera deliberadamente una advertencia sin datos.
- **INTEGRATION**. Con Node 22 y Azurite se consultó disponibilidad y se guardaron tres solicitudes distintas con permisos de consulta y alta. Tres reintentos devolvieron sus registros originales. Se comprobaron tres avisos simulados, sin tráfico a destinatarios reales. El ensayo de navegador con almacenamiento local también devolvió 201 y se cotejó en la tabla.
- **INTEGRATION**. La cabecera, estilos y distribución afectan las nueve páginas. Pasaron 20 pruebas Playwright en Chromium contra el paquete, incluidos 216 enlaces internos, versiones con y sin scripts, teclado, movimiento reducido, los seis diálogos, cuatro casos, respuestas tardías o inválidas, doble envío, alternativa con y sin portapapeles y ausencia de datos del formulario en eventos y URL.
- **Accesibilidad y diseño**. Reflujo a 320, 390, 768, 820, 1024, 1121, 1200, 1341 y 1440 px. Sin infracciones detectadas por las reglas automáticas A y AA ejecutadas con axe a 390 y 1440 px. Se revisó visualmente la carga con las fuentes de marca. Las pruebas automatizadas bloquean la red externa y usan también las fuentes de reserva. Quedan pendientes la lectura con tecnologías de asistencia y la comprobación en teléfonos físicos.
- **Rendimiento local**. Tres cargas frías por vista y ancho en Chromium, sin limitación de red, observadas hasta 2,2 segundos después de cargar la página. Tras corregir el menú, se midieron medianas de desplazamiento de 0,005 y 0,033 en Inicio y 0,037 y 0,053 en Daniela a 390 y 1440 px. El peso inicial de imágenes en Daniela fue de 71 575 bytes. Son observaciones de laboratorio previas a los últimos retoques de texto y espaciado. Faltan métricas de campo.
- **Distribución**. Veinte archivos permitidos, incluida la configuración de Azure. Coincidencia entre recursos del paquete y origen. Los dos archivos sensibles devolvieron 404 por URL directa local. Los cinco recursos gráficos distribuidos no tenían campos EXIF. Se verificaron sintaxis de los dos YAML, auditorías npm y diferencias de Git. No se ejecutó un despliegue ni GitHub Actions.

Los comandos de reproducción y la operación de la bandeja se encuentran en el [README](../README.md).

## Registro de comprobación bibliográfica

Contraste documental asistido el 21 de diciembre de 2026. Las tres piezas son lecturas de Ruwa Studio con propuestas de uso. No son investigaciones originales ni una evaluación de impacto de Daniela. La revisión independiente de publicación sigue pendiente.

| Lectura y afirmación | Referencia original y registro | Límite de la inferencia |
| --- | --- | --- |
| Pistas. Rendimiento relativo durante la práctica y después sin ayuda | [Bastani et al., tabla 1](https://doi.org/10.1073/pnas.2422633122) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40560616/) | Matemáticas en secundaria, comparaciones con el control. No restar porcentajes entre tareas ni concluir equivalencia por falta de significación. |
| Alcance de la corrección | [PNAS, corrección](https://doi.org/10.1073/pnas.2518204122) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40833419/) | Corrige una afiliación. |
| Pistas. Andamiaje y autonomía | [Van de Pol et al.](https://doi.org/10.1007/s10648-010-9127-6) · [ERIC](https://eric.ed.gov/?id=EJ924182) | Revisión de interacciones educativas. No prescribe un número de pistas. |
| Tutoría. Pruebas previas y posteriores a dos lecciones | [Kestin et al., diseño y resultados](https://doi.org/10.1038/s41598-025-97652-6) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40537565/) | 194 estudiantes elegibles. Ganancia inmediata en física universitaria. No se infiere retención prolongada. |
| Evaluación. Decidir a partir de la evidencia | [Black y Wiliam, p. 9](https://doi.org/10.1007/s11092-008-9068-5) · [ERIC](https://eric.ed.gov/?id=EJ829749) | Marco conceptual. La agrupación propuesta es un ejemplo. |
| Evaluación. Meta, situación y siguiente paso | [Hattie y Timperley, pp. 86–90](https://doi.org/10.3102/003465430298487) · [ERIC](https://eric.ed.gov/?id=EJ782448) | Síntesis sobre retroalimentación. No define un umbral universal. |
| Evaluación. Confianza y pensamiento crítico declarado | [Lee et al., CHI](https://doi.org/10.1145/3706598.3713778) · [DBLP](https://dblp.org/rec/conf/chi/LeeSTDRBW25.html) | Encuesta a 319 profesionales. Una asociación autoinformada no demuestra causalidad ni se extrapola a escolares. |

Algunos índices presentan verificaciones automáticas al rastreo. Conservar DOI y enlace alternativo. Antes de editar una conclusión, revisar el original y las correcciones, registrar fecha y responsable, actualizar el texto y su marcado y volver a comprobar las citas.

## Revisión editorial de la edición para producción

El 21 de diciembre de 2026 se contrastaron el modelo, las lecturas y los ejemplos con el inventario de quince dimensiones. Las cinco decisiones del [modelo pedagógico](../fundamentos/index.html#modelo) relacionan tres temas cada una con prácticas de aula, fuentes y recorridos. Las referencias a un marco educativo documentan su procedencia. La elección de los pesos, reglas, umbrales e interfaces corresponde al diseño del producto y a la configuración institucional.

- Se revisaron autoría, población y contraste de las lecturas, diferencia entre acierto asistido y autonomía, y distinción entre evidencia de aula y recuperación académica.
- La descripción de las prácticas de aula se separó de la automatización. Los materiales públicos emplean ejemplos ficticios. No se adjudican mejoras de rendimiento a Daniela.
- La revisión es editorial y documental asistida. No implica arbitraje externo ni validación de resultados por terceros.
- Por el cambio en estilos compartidos se aplica INTEGRATION a las nueve páginas. La comprobación adicional abre las cinco decisiones con teclado a 320 px, verifica las quince subsecciones, la accesibilidad del contenido expandido y el enlace al mapa.

## Antes y después de la salida

1. Confirmar segunda lectura pedagógica, comercial y de confidencialidad. Revisar también texto alternativo, metadatos sociales, recursos y riesgo de reidentificación. No atribuir resultados a instituciones. Probar comprensión con docentes, directivos y lectores académicos antes de afirmar mejoras de conversión.
2. Validar la bandeja autorizada en preproducción, titular y suplente, permisos, vencimiento, retención y canal de aviso. Si el receptor no está habilitado, mantener el modo correo. Las demostraciones locales no confirman atención real del buzón.
3. Tras publicar, comprobar dominio, ingreso, redirecciones, anclas, formulario, mapa del sitio, tarjetas sociales, datos estructurados y las dos URL retiradas, incluso en cachés. Si persiste una copia, invalidar el recurso en el distribuidor afectado y verificar de nuevo. Revisar por separado el acceso a versiones históricas y artefactos anteriores.
4. Si falla la captación, deshabilitar la integración para pasar al correo y conciliar los pendientes. Ante regresión de contenido usar únicamente un paquete revisado que conserve la exclusión de capturas y la confirmación verificable. Nunca restaurar sin revisión el paquete original.
