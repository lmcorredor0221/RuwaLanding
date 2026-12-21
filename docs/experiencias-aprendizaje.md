# Experiencias de aprendizaje en la ficha de Daniela

Base de RuwaLanding `9b67155`. El cambio abarca la ficha, su acceso desde Fundamentos, los recursos permitidos del paquete y los eventos locales. Los ejemplos utilizan un solo criterio con cuatro asignaciones ficticias independientes. Los desenlaces se sustituyen entre sí y no se guardan.

## Alcance de las pruebas

- **REUSE**. Mantener el mapa de cuatro estados, navegación, página de contacto, recepción de solicitudes, tres lecturas y destinos actuales. Reutilizar las pruebas de la landing y la política de publicación sin activar operaciones reales.
- **FOCAL**. Contrastar las 625 combinaciones y la ausencia de datos con `decide`. Validar modalidades y desenlaces de recuperación frente a `assessStep`, `contrast` y `academicDecision` del backend `dac636a`. La comparación es local y de solo lectura. El sitio no consume el backend académico.
- **INTEGRATION**. Ensamblar el sitio y probar apertura desde mapa y desde Fundamentos, actividad guiada, retorno, reinicio, accesibilidad, recursos, límites de privacidad y salida a la solicitud. Comprobar continuidad de las nueve páginas y del formulario con datos de prueba.

## Recorrido para la demostración

1. Abrir [Daniela](../productos/daniela.html#mapa), elegir **Con ayuda** y pulsar **Probar un caso individual**. También se llega desde la cuarta decisión de [Fundamentos](../fundamentos/index.html#intervenir).
2. Comparar 81,25 % de dominio con 25 % de autonomía. Cambiar el segundo taller a **Sin pistas**. El dominio pasa a 85 % y la autonomía a 50 %. El caso deja de recomendar un taller. Desplegar el cálculo.
3. Comparar **Error recurrente** con **Apoyo combinado**. En el segundo, probar el tutor, mostrar la pregunta y leer la tarea posterior. Simular la asignación.
4. Alternar entre tres pistas, explicación autónoma y validación en clase. La primera cuenta como progreso. Las otras dos verifican el criterio. Solo la evidencia con equivalencia en la rúbrica habilita la recuperación del ejemplo. Probar los tres modos de recuperación.
5. Reiniciar o regresar al mapa. La solicitud de demo y la explicación del piloto están disponibles en cualquier etapa.

| Caso inicial | Dominio | Autonomía | Propuesta |
| --- | --- | --- | --- |
| Con pistas | 81,25 % | 25 % | Taller para comprobar autonomía |
| Error recurrente | 46,25 % | 50 % | Tutor |
| Apoyo combinado | 30 % | 0 % | Tutor y taller |
| Más autonomía | 85 % | 50 % | Observar |
| Sin evidencia | Sin datos | Sin datos | Esperar |

El alcance de [criterio.js](../assets/criterio.js) es intencionalmente limitado. Se representa un criterio de distributiva, cero o cuatro resultados de talleres distintos, sin episodios abiertos ni verificaciones fallidas anteriores. Se compara antes de redondear. La comprobación nueva es alternativa a las demás y no se añade a la matriz inicial. La política fija del caso es ilustrativa. En Daniela los parámetros institucionales y del periodo pueden cambiar. No se simula una recalificación de toda la asignatura.

## Verificación local

Desde la raíz de RuwaLanding, con Node 22 y Chromium de Playwright, ejecutar en PowerShell

```powershell
npm run build
$env:CI = 'true'
npm test
```

Para comparar de nuevo con el motor en el checkout local contiguo, ejecutar por separado el siguiente comando. El proceso no requiere credenciales, datos de estudiantes ni servicios activos.

```powershell
& '../DanielaBackend/node_modules/.bin/tsx.cmd' tests/paridad-daniela.ts
```

- Pasaron las 4 pruebas unitarias del receptor y 29 de navegador sobre el paquete local, incluidas las 8 de [la experiencia](../tests/experiencia.spec.js).
- El contraste devolvió 67 casos sin señal nueva, 308 por verificar, 18 brechas focales, 189 comprobaciones de autonomía, 43 brechas prioritarias y un caso sin evidencia. Coincidieron las 90 combinaciones de acción, evidencia, modalidad y validación.
- Se conservaron todos los destinos y anclas de las nueve páginas. El inventario pasó de 227 a 233 enlaces internos. El paquete contiene 23 archivos. El aumento estimado de HTML, JS y CSS comprimidos con gzip en la ruta de Daniela fue de 12 222 bytes frente a la base, sin fuentes, dependencias o imágenes nuevas.
- En la primera ejecución remota se detectaron solicitudes tardías de dos ilustraciones repetidas en las tarjetas de la ficha. Se unificó la carga de esas tarjetas y los avatares de las etapas. La prueba focal exige que las seis instancias estén cargadas antes de desconectar y conserva la comprobación de cero solicitudes durante el recorrido.
- Se comprobó la navegación de las tres etapas entre 320 y 1440 píxeles, con teclado, movimiento reducido, análisis automatizado de accesibilidad y fuentes de reserva. Se revisaron además el contraste forzado y la carga con latencia simulada. Con el módulo bloqueado queda el ejemplo de lectura. Una vez cargada la ficha, se puede recorrer el caso sin conexión. La solicitud requiere recuperar la conexión.
- Se probó el enlace de salida hasta el receptor de Azurite con datos sintéticos. El alta respondió 201 y el reintento con el mismo identificador respondió 200. Se verificó una fila para ese identificador. Los campos del caso no viajan en el formulario. Las imágenes retiradas siguieron devolviendo 404 en el paquete local.

## Límites y salida

Los eventos locales `ruwa:metric` indican etapa o clic con etiquetas fijas. No se adjuntan resultados ni datos de contacto. No se habilitó analítica externa. Para evaluar la propuesta, contar solicitudes confirmadas y reuniones, excluir pruebas y separar los clics de las solicitudes. Sin denominador comparable no se puede atribuir una tasa de conversión a este cambio.

Antes de publicar, verificar con lector de pantalla y dispositivos físicos. Pedir a docentes, directivos y coordinadores que expliquen la recomendación y distingan verificación, nota y asignación simulada. Meta del plan de cuatro de cinco participantes por perfil sin ayuda y sin confundir las decisiones con acciones reales. Quedan fuera de esta verificación el estudio con participantes, la integración remota y la publicación. Ante una regresión se puede revertir el incremento completo sin migraciones.
