# PatitasFelices — Sitio Web de Adopción de Mascotas

Proyecto web 100% estático (**HTML5 + CSS3 + JavaScript Vanilla**) diseñado para desplegarse directamente en **GitHub Pages** sin pasos de compilación (`build`), dependencias ni servidores.

## Estructura de archivos

- `index.html`: Estructura semántica completa (catálogo, filtros, formulario de registro de mascotas, panel de citas y modal de agendamiento).
- `styles.css`: Diseño responsivo moderno con variables CSS.
- `app.js`: Lógica de filtrado, registro de mascotas, agendamiento de citas, exportación JSON y persistencia en `localStorage`.
- `.nojekyll`: Archivo vacío que indica a GitHub Pages servir los archivos tal cual sin procesarlos con Jekyll.

## Cómo subir y activar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo, `adopcion-mascotas`).
2. Sube los archivos de esta carpeta (`index.html`, `styles.css`, `app.js`, `.nojekyll` y `README.md`) a la raíz de la rama `main`.
3. En tu repositorio de GitHub, ve a **Settings → Pages**.
4. En **Source**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y haz clic en **Save**.
5. En unos segundos tendrás tu URL pública lista.
