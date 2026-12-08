# Ruwa Studio — Landing page

Sitio estático con páginas HTML, estilos CSS, JavaScript e imágenes bajo `assets/` y `productos/`. No requiere un framework ni dependencias de terceros para ejecutar.

## Requisitos y ejecución local

- Node.js 22 o posterior.

```bash
npm start
```

Abre `http://127.0.0.1:4173`. Puedes cambiar el puerto con `PORT=8080 npm start` (en PowerShell: `$env:PORT=8080; npm start`).

## Despliegue

Publica los archivos HTML, CSS, JS e imágenes como un sitio estático con HTTPS. No hay compilación. Confirma que las rutas relativas de imágenes y páginas se conserven. Los formularios y enlaces externos deben apuntar a servicios configurados por Ruwa; este repositorio no contiene credenciales de esos servicios.

## Repositorio fuente

Este repositorio es el origen independiente de la landing de Ruwa Studio. Sus cambios, compilación estática y publicación se versionan aquí y no requieren el repositorio backend de Daniela. La línea base conjunta registra su commit junto con los dos componentes de Daniela, pero los cambios de Ruwa mantienen su propio historial y ciclo de publicación.

## Configuración Azure Free

El destino preparado es la Static Web App `ruwa-landing-free`, con plan **Free**. El flujo [Prepare or deploy Ruwa on Azure Free](.github/workflows/azure-ruwa.yml) se inicia únicamente desde **Actions → Run workflow**, seleccionando `main`. No tiene eventos push, pull request ni horarios. El input `deploy` es `false` por defecto: en ese modo se prepara un artefacto público de siete días sin publicarlo.

El empaquetado incluye las cuatro páginas HTML de la raíz y los archivos estáticos admitidos bajo `assets/` y `productos/`. Conserva las rutas y rechaza enlaces simbólicos y extensiones que no estén en la lista de tipos públicos. Los archivos ocultos se excluyen. `serve.cjs`, los manifiestos npm, README y `.github/` no forman parte del sitio publicado.

Para publicar posteriormente deben cumplirse las dos condiciones: seleccionar `deploy: true` y establecer la variable **del repositorio** `AZURE_DEPLOYMENT_ENABLED=true`. La configuración inicial deja esa variable en `false`. El job de publicación usa el entorno GitHub `azure-config`, que debe permitir únicamente la rama `main`, y requiere:

- Variable del repositorio `AZURE_STATIC_WEB_APP_NAME=ruwa-landing-free`.
- Secreto `AZURE_STATIC_WEB_APPS_API_TOKEN` del recurso `ruwa-landing-free`, almacenado preferiblemente en el entorno `azure-config`.

El token identifica el destino real de la acción; el nombre de la variable es una comprobación de la configuración esperada. El token no debe guardarse en archivos ni imprimirse en registros. El flujo no crea infraestructura, cambia de plan, configura dominios ni habilita servicios adicionales. La acción oficial consume el artefacto preparado con `skip_app_build: true`; no ejecuta el servidor local ni una API.

El plan Free evita cargos de alojamiento dentro de sus límites de uso. El crédito inicial de USD 200 de una cuenta Azure gratuita vence a los 30 días; no es un saldo mensual. Hay que conservar el límite de gasto activado y revisar el saldo y vencimiento reales de la suscripción. Los presupuestos son alertas y no detienen automáticamente el consumo. La disponibilidad de los recursos cuando termina la prueba depende del estado de la suscripción. [Planes de Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/plans), [cuenta gratuita](https://azure.microsoft.com/en-us/free/free-account-faq/), [límite de gasto](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/spending-limit), [presupuestos](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets).

Durante la configuración se puede ejecutar el workflow con `deploy: false` para verificar el empaquetado y generar el artefacto. Esta comprobación no publica la landing ni acredita un despliegue realizado. Las acciones están fijadas por SHA: [checkout](https://github.com/actions/checkout), [upload-artifact](https://github.com/actions/upload-artifact), [download-artifact](https://github.com/actions/download-artifact) y [Static Web Apps deploy](https://github.com/Azure/static-web-apps-deploy). La [configuración oficial de publicación](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration) describe el token de despliegue y las rutas del artefacto.
