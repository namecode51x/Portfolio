# Portfolio — NameCode51 🎮 | Vync Studio

Web portafolio personal: desarrollador de juegos de Roblox, fundador de Vync Studio.

## 🌐 Ver la web
Activada con **GitHub Pages**: `https://namecode51x.github.io/Portfolio/`

## Qué incluye
- Tema azul con aurora animada y degradados, pulido con reglas de diseño profesional (easing exponencial, foco visible, jerarquía tipográfica)
- **Galería automática** con 3 categorías: Modelos 3D, Construcciones y Sistemas
- **Juegos automáticos**: se cargan solos desde la comunidad de Roblox de Vync Studio
- **Proyectos de GitHub automáticos**: tus repos públicos aparecen solos
- **Skin de Roblox en vivo** en el héroe: se carga desde la API de Roblox (si cambias de skin, la web se actualiza) y es arrastrable
- Logo personal (monograma 51); el robot de Vync Studio aparece solo en los espacios de la comunidad
- Enlaces a la comunidad [Vync Studio](https://www.roblox.com/es/communities/877730011/Vync-Studio#!/about) y al perfil de Roblox
- Efecto de escritura, barras de skills animadas, tilt 3D, lightbox, responsive

## 📸 Cómo añadir fotos y videos a la galería (sin tocar código)
1. Entra al repo → **Add file → Upload files**
2. Sube tus archivos a la carpeta que toque:
   - `media/modelos/` → modelos 3D hechos en Blender
   - `media/construcciones/` → maps y builds
   - `media/sistemas/` → capturas/videos de tus scripts y GUIs
3. Formatos: imágenes `png, jpg, webp, gif` y videos `mp4, webm`
4. Al guardar, aparecen automáticamente en la web (recarga la página)

> Consejo para videos: graba la pantalla en Roblox Studio, exporta en **MP4** y mantén los archivos por debajo de ~50 MB para que carguen rápido.

## Cómo funciona lo automático
- **Juegos**: la web consulta la API pública de Roblox del grupo de Vync Studio (id `877730011`). Cada juego público nuevo aparece solo.
- **GitHub**: consulta la API pública de tu usuario (`namecode51x`) y muestra hasta 6 repos públicos sin forks, ordenados por actividad.

## Personalización rápida (en `index.html`)
1. **Discord**: busca `TU_ID_AQUI` y pon tu ID real.
2. **Porcentajes de skills**: cambia `data-w="92%"` y el texto `bar-val`.
3. **Roles del efecto de escritura**: edita la lista `roles` en el `<script>`.
4. **Colores**: variables CSS al inicio (`--sky`, `--blue`, `--grad`).
