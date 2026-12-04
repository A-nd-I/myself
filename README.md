# A-ND-I · Portafolio con Toolkit

Descomprime el ZIP y abre `index.html`. Para publicar el sitio, sube el contenido de la carpeta completo y conserva las rutas relativas. No requiere compilación.

| Archivo | Contenido |
| --- | --- |
| `index.html` | Secciones del portafolio, navegación y estructura del Toolkit |
| `resume.html` | Página de hoja de vida enlazada desde «Sobre mí» |
| `css/portfolio.css` | Estilos del portafolio, temas y navegación |
| `css/toolkit.css` | Estilos de la animación, cuestionario y medidor |
| `js/theme-start.js` y `js/portfolio.js` | Inicio del tema, idiomas, navegación y flecha para volver arriba |
| `js/scroll-story.js` | Secuencia flotante de troncos, fogata y robot guiada por el desplazamiento |
| `js/toolkit/content.js` | Las siete etapas, preguntas y textos en inglés y español |
| `js/toolkit/animation.js` y `js/toolkit/quiz.js` | Animación, respuestas y navegación del cuestionario |
| `js/toolkit/report.js` | Diseño y exportación del informe PDF |
| `js/toolkit/report-fonts.js`, `js/vendor/pdf-lib.js` y `assets/fonts/` | Fuentes, licencias y dependencia local de exportación |

La portada conserva la ruta original `mypic.jpeg`. Si tienes esa foto, ponla junto a `index.html`. Mientras tanto se muestra el fondo gráfico del portafolio. Los iconos existentes de Bootstrap se cargan desde el CDN que ya usaba el sitio.

El cuestionario conserva sus respuestas mientras la página está abierta. El PDF usa el idioma seleccionado al iniciar la descarga.
