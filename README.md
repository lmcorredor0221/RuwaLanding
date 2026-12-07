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