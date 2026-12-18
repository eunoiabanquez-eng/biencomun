# Ingeniería inversa · <Sitio de FixMyStreet>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- Etiquetas semánticas: Usa `<header>`, `<nav>`, `<main>`, `<section>` y `<footer>`, pero omite `<article>` para las tarjetas de reportes (usa `<div>` o `<li>`) y `<aside>` para el panel lateral.
- Layout:En portada usa bloques centrados (`max-width`) y Flexbox para el buscador; en la vista de mapa usa Flexbox en dos columnas (`100vh`) que se apila en móvil (`375 px`).

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | `#FFD500` (marca) y `#1E1E1E` (botones) |
| Color de fondo | `#FFFFFF` y `#F5F5F5` |
| Tipografía de títulos | `Helvetica Neue, Arial, sans-serif` |
| Tipografía de texto | `Helvetica Neue, Arial, sans-serif` |
| Tamaño base del texto | `16px` (`1rem`) |
| Espaciado típico | `8px`, `16px` y `24px` |
| Radio de bordes | `4px` |

## 3. Red (pestaña Network → Fetch/XHR)

- Peticiones al cargar:En portada solo carga HTML y estáticos; en `/around` lanza peticiones `GET` con las coordenadas visibles (`bbox`) para traer los pines cercanos.
- Formato de datos (JSON):
  ```json
  {
    "pins": [
      { "id": 482190, "lat": 51.5014, "lng": -0.1419, "title": "Farola apagada", "state": "open" }
    ]
  }
- ¿Qué pasa en la red cuando filtras o buscas? Al buscar una ubicación ejecuta `GET /around?pc=...` para geocodificar y centrar el mapa; al aplicar filtros de categoría/estado o mover el mapa, dispara peticiones `GET` asíncronas con las coordenadas visibles (`bbox`) y el filtro activo para actualizar los pines en JSON sin recargar toda la página.

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)? Guarda la búsqueda inicial (`?pc=...`), las coordenadas y nivel de zoom (`?lat=...&lon=...&zoom=...`) y los filtros activos (`open`, `fixed`, categoría) mediante la History API (`pushState`).
- ¿Qué guarda en cookies y localStorage? En Cookies guarda el ID de sesión (`fixmystreet_session`), preferencias de idioma/región y el token CSRF; en localStorage / IndexedDB guarda caché de teselas del mapa y preferencias de vista para evitar recargas repetidas.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |

| Rendimiento | 49|100 |
| Accesibilidad | 90|100 |
| Buenas prácticas |100| 92|

## 6. Hallazgos

| # | Hallazgo | Captura |
| 1 | Estructura: Usa `<header>`, `<nav>` y `<main>` con un buscador directo en portada. | ![Hallazgo 1](img/image-1.png) |
| 2 | Estructura: Vista dividida en dos columnas (lista lateral + mapa a la derecha) que se apila en móvil. | ![Hallazgo 2](img/image-2.png)|
| 3 | Sistema de diseño:Tipografía sans-serif de `16px` con botones primarios de alto contraste. | ![Hallazgo 3](img/image3.png) |
| 4 | Sistema de diseño:Etiquetas y pines diferenciados por color según el estado del reporte. | ![Hallazgo 4](img/image4.png)|
| 5 | Red:Peticiones `Fetch/XHR` (`GET`) que traen los pines en JSON al mover el mapa. | ![Hallazgo 5](img/image5.png)|
| 6 | Red: Carga progresiva de teselas (*tiles* `256x256 px`) y recursos comprimidos. | ![Hallazgo 6](img/image6.png) |
| 7 | Estado: Sincroniza coordenadas y filtros en la URL con `pushState` sin recargar. | ![Hallazgo 7](img/image7.png) |
| 8 | Estado: Formulario de reporte por pasos dinámicos conservando los datos ingresados. | ![Hallazgo 8](img/image8.png) |
| 9 | Lighthouse:Puntaje base en escritorio con oportunidades de mejora en carga y semántica. | ![Hallazgo 9](img/imagen9.png)|
| 10 |Lighthouse:En móvil (`375 px`) falla el contraste, el tamaño táctil y faltan atributos `alt`. | ![Hallazgo 10](img/image10.png) |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. Rendimiento y velocidad de carga (`65` → `100` en Performance): Eliminé scripts externos bloqueantes y recursos pesados, logrando un *First Contentful Paint* de `0.2 s` y *Largest Contentful Paint* de `0.3 s` frente a la carga lenta del sitio original.
2. Accesibilidad móvil y áreas táctiles (`90` → `100` en Accessibility):Aumenté el contraste entre texto y fondo, agregué etiquetas semánticas claras (`<header>`, `<nav>`, `<main>`, `<article>`) y amplié el tamaño y espaciado de los botones y filtros (`Todos`, `Abiertos`, `En revisión`, `Resueltos`) para facilitar su uso táctil a `375 px`.
3. Optimización SEO y estructura documental (`83` → `100` en SEO): Incorporé metadatos descriptivos (`<meta name="description">`), atributo de idioma (`lang="es"`), jerarquía única de encabezados (`<h1>`) y texto alternativo descriptivo en elementos visuales.
