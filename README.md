# Portfolio — NameCode51 🎮

Web portafolio personal para desarrollador de juegos de Roblox.

## Cómo verla
Abre `index.html` en cualquier navegador (doble clic). No necesita servidor ni dependencias.

## Qué incluye
- Diseño oscuro con aurora animada, grid y textura de ruido (nada plano)
- Glassmorphism (tarjetas de cristal con blur), degradados violeta→cian
- Efecto de escritura en el héroe con tus roles
- Barras de skills animadas al hacer scroll
- Tilt 3D en las tarjetas de proyectos
- Menú responsive para móvil
- 100% un solo archivo: `index.html` (HTML + CSS + JS)

## Personalizar (todo está dentro de `index.html`)
1. **Proyectos reales**: busca la sección `<!-- PROYECTOS -->` y edita nombre, descripción, tags y el fondo de cada tarjeta (`pt-1`, `pt-2`, `pt-3`).
2. **Discord y Roblox**: en la sección `<!-- CONTACTO -->` reemplaza `TU_ID_AQUI` en los enlaces por tu ID real de Discord y de Roblox.
3. **Porcentajes de skills**: cambia los valores `data-w="92%"` y el texto `<span class="bar-val">92%</span>`.
4. **Roles del efecto de escritura**: edita la lista `roles` en el `<script>` del final.
5. **Colores**: cambia las variables al inicio del CSS (`--violet`, `--cyan`, `--grad`).

## Publicar gratis
1. Sube `index.html` a un repositorio de GitHub.
2. En el repo: Settings → Pages → Branch: `main` → Save.
3. Tu web queda en `https://tuusuario.github.io/nombre-del-repo/`.
