
/* ===== Barras de skills: se rellenan al entrar en vista (el contenido nunca se mueve) ===== */
function fillBars(scope){
  scope.querySelectorAll('.bar i').forEach(b => b.style.width = b.dataset.w);
  scope.querySelectorAll('.bar-val').forEach(v => {
    const target = parseInt(v.textContent) || 0, t0 = performance.now();
    (function tick(t){
      const p = Math.min((t - t0)/1300, 1);
      v.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + '%';
      if(p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}
const skillsGridEl = document.querySelector('.skills-grid');
if(skillsGridEl){
  if('IntersectionObserver' in window){
    const barIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting){ fillBars(skillsGridEl); barIO.disconnect(); } });
    }, {threshold: .15});
    barIO.observe(skillsGridEl);
  }else{
    fillBars(skillsGridEl);
  }
}

/* ===== Toast (declarado arriba: se usa en toda la web) ===== */
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg){
  if(!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3400);
}

/* ===== Red: timeout + caché local + reintento ===== */
function fetchJSON(url, ms = 8000){
  return new Promise((resolve, reject) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    fetch(url, {signal: ctrl.signal})
      .then(r => { clearTimeout(timer); if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { clearTimeout(timer); resolve(d); })
      .catch(e => { clearTimeout(timer); reject(e); });
  });
}
function cachedJSON(key, url, ms = 8000){
  const store = `nc51-${key}`;
  let stale = null;
  try{ stale = JSON.parse(localStorage.getItem(store) || 'null'); }catch(e){}
  if(stale && Date.now() - stale.t < 15*60*1000) return Promise.resolve(stale.d);
  return fetchJSON(url, ms).then(d => {
    try{ localStorage.setItem(store, JSON.stringify({t: Date.now(), d})); }catch(e){}
    return d;
  }).catch(err => {
    if(stale) return stale.d;
    throw err;
  });
}

/* ===== Nav al scrollear ===== */
const nav = document.getElementById('nav');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 30);
}, {passive:true});

/* ===== Menú móvil ===== */
const burger = document.getElementById('burger'), links = document.getElementById('navLinks');
burger.addEventListener('click', () => { burger.classList.toggle('open'); links.classList.toggle('open'); });
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); links.classList.remove('open'); }));

/* ===== Discord: copiar usuario ===== */
document.getElementById('discordBtn').addEventListener('click', e => {
  try{
    navigator.clipboard.writeText('zok.1').then(() => {
      showToast(t('toast_copy'));
    }).catch(() => showToast(t('toast_fb')));
  }catch(err){ showToast(t('toast_fb')); }
});

document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('paused', document.hidden);
});

/* ===== Partículas + confeti (un solo rAF por frame: duplicar el scheduling crece 2^n y congela la página) ===== */
const canvas = document.getElementById('particles'), ctx = canvas.getContext ? canvas.getContext('2d') : null;
let W, H, parts = [];
const COLORS = ['#64ffda','#60a5fa','#818cf8','#e0f2fe','#0ea5e9'];
function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
if(ctx){ resize(); addEventListener('resize', resize); }
const P_COUNT = innerWidth < 700 ? 20 : 34;
for(let i = 0; i < P_COUNT; i++) parts.push({
  x: Math.random()*innerWidth, y: Math.random()*innerHeight,
  r: Math.random()*2.2 + .6, vy: -(Math.random()*.35 + .12), vx: (Math.random()-.5)*.15,
  c: COLORS[Math.random()*COLORS.length|0], a: Math.random()*.5 + .15, depth: Math.random()*.8 + .2
});
let pmx = 0, pmy = 0;
addEventListener('mousemove', e => { pmx = (e.clientX/innerWidth - .5); pmy = (e.clientY/innerHeight - .5); });
(function draw(){
  requestAnimationFrame(draw);
  if(!ctx || document.hidden) return;
  try{
    ctx.clearRect(0, 0, W, H);
    for(let i = parts.length - 1; i >= 0; i--){
      const p = parts[i];
      p.y += p.vy; p.x += p.vx + pmx * p.depth * .6;
      if(p.y < -12){ p.y = H + 12; p.x = Math.random()*W; }
      if(p.x < -12) p.x = W + 12; else if(p.x > W + 12) p.x = -12;
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x - pmx * p.depth * 30, p.y - pmy * p.depth * 16, p.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }catch(e){ /* un frame fallido no mata el bucle */ }
})();

/* ===== Skin de Roblox (punto-matriz estático, sin interacción) ===== */
const botImg = document.getElementById('bot'), botCanvas = document.getElementById('botCanvas'), botDotsEl = document.getElementById('botDots');
let bot = botImg;

/* ===== Skin de Roblox en vivo: halftone punto-matriz ===== */
function renderPixels(url){
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try{
        const S = 420, off = document.createElement('canvas');
        off.width = S; off.height = S;
        const octx = off.getContext('2d');
        octx.drawImage(img, 0, 0, S, S);
        resolve(octx.getImageData(0, 0, S, S).data);
      }catch(err){ reject(err); }
    };
    img.onerror = reject;
    img.src = url;
  });
}
function useCanvas(){
  bot = botCanvas;
  botImg.style.display = 'none';
  botDotsEl.classList.remove('show');
  botCanvas.classList.add('show');
}
function useDots(url){
  bot = botDotsEl;
  botImg.style.display = 'none';
  botCanvas.classList.remove('show');
  botDotsEl.style.webkitMaskImage = `url("${url}")`;
  botDotsEl.style.maskImage = `url("${url}")`;
  botDotsEl.classList.add('show');
}

/* ===== Skin en punto-matriz estático: denso, sin física ni interacción ===== */
const bctx = botCanvas.getContext ? botCanvas.getContext('2d') : null;
const BDPR = Math.min(devicePixelRatio || 1, 2);
function sizeBotCanvas(){
  if(!bctx) return;
  botCanvas.width = 420 * BDPR;
  botCanvas.height = 420 * BDPR;
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
}
let dots = [];
function drawHalftone(data){
  if(!bctx) return;
  const S = 420, step = 4;
  sizeBotCanvas();
  bctx.setTransform(BDPR, 0, 0, BDPR, 0, 0);
  bctx.clearRect(0, 0, S, S);
  dots = [];
  for(let y = 2; y < S; y += step){
    for(let x = 2; x < S; x += step){
      const i = (((y|0)*S) + (x|0)) * 4, a = data[i+3];
      if(a < 30) continue;
      const r = data[i], g = data[i+1], b = data[i+2];
      const lum = (r*.3 + g*.59 + b*.11) / 255;
      const rad = step * (.46 + .17*(1 - lum));
      const dx = x - 210, dy = y - 210;
      dots.push({x, y, r: rad, col: `rgb(${r},${g},${b})`, d: Math.sqrt(dx*dx + dy*dy), ph: (x + y) * .013, ox: 0, oy: 0});
      bctx.fillStyle = `rgb(${r},${g},${b})`;
      bctx.beginPath();
      bctx.arc(x, y, rad, 0, 6.2832);
      bctx.fill();
    }
  }
}
(async () => {
  if(bctx){
    try{
      drawHalftone(await renderPixels(botImg.src));
      useCanvas();
    }
    catch(e){ /* se queda la imagen normal de reserva */ }
    try{
      const t = await cachedJSON('avatar', 'https://thumbnails.roproxy.com/v1/users/avatar?userIds=9808241609&size=420x420&format=Png&isCircular=false');
      const d = (t.data || [])[0];
      if(d && d.state === 'Completed' && d.imageUrl){
        try{
          drawHalftone(await renderPixels(d.imageUrl));
          useCanvas();
        }
        catch(err){ useDots(d.imageUrl); }
      }
    }catch(e){ /* se queda el punto-matriz del monograma */ }
  }
})();

/* ===== Animación de la skin al pasar el cursor: separación de puntos =====
   Al entrar, los puntos se separan suavemente: la figura "florece" hacia afuera
   con un vaivén orgánico y el cursor ahueca la nube a su paso (repulsión fluida).
   Al salir, todo vuelve a encajar en el halftone exacto. Sin hover: estático perfecto. */
const botWrap = document.getElementById('botWrap');
let hState = 'idle', hT0 = 0, hRaf = 0, lastT = 0;
let mx = 210, my = 210;
const SEP_IN = 600, SEP_OUT = 820;   /* rampa de entrada y salida de la separación */
const SEP_EXP = 17;                  /* apertura global desde el centro */
const REP_R = 135, REP_PUSH = 46;    /* radio y empuje del cursor */
function easeOut(p){ return 1 - Math.pow(1 - p, 3); }
function paintSkin(now, dt){
  if(!bctx) return;
  const S = 420;
  bctx.setTransform(BDPR, 0, 0, BDPR, 0, 0);
  bctx.clearRect(0, 0, S, S);
  const t = now - hT0;
  let sep = 0;
  if(hState === 'hover') sep = easeOut(Math.min(t / SEP_IN, 1));
  else if(hState === 'leave') sep = 1 - Math.min(t / SEP_OUT, 1);
  const k = 1 - Math.exp(-(dt || 16) / 110); /* suavizado independiente del framerate */
  for(let i = 0; i < dots.length; i++){
    const o = dots[i];
    /* objetivo 1: apertura orgánica desde el centro (cada punto con su propio vaivén) */
    const wob = .72 + .28 * Math.sin(o.ph * 2.7 + now * .0012 + o.d * .011);
    const inv = sep * SEP_EXP * wob / (o.d || 1);
    let tx = (o.x - 210) * inv, ty = (o.y - 210) * inv;
    /* objetivo 2: repulsión del cursor sobre la posición actual del punto */
    const dx = o.x + o.ox - mx, dy = o.y + o.oy - my;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist < REP_R && dist > .01){
      let rep = 1 - dist / REP_R;
      rep *= rep * sep * REP_PUSH;
      tx += dx / dist * rep; ty += dy / dist * rep;
    }
    o.ox += (tx - o.ox) * k;
    o.oy += (ty - o.oy) * k;
    /* tamaño: respiración sutil + los puntos muy desplazados brillan un poco más */
    const disp = Math.sqrt(o.ox*o.ox + o.oy*o.oy);
    const s = 1 + sep * .05 * Math.sin(now * .0021 + o.ph) + Math.min(disp / REP_PUSH, 1) * .16;
    bctx.fillStyle = o.col;
    bctx.beginPath();
    bctx.arc(o.x + o.ox, o.y + o.oy, o.r * s, 0, 6.2832);
    bctx.fill();
  }
}
function skinLoop(now){
  const dt = Math.min(now - lastT, 50); lastT = now;
  if(hState === 'leave' && now - hT0 >= SEP_OUT + 260){
    for(let i = 0; i < dots.length; i++){ dots[i].ox = 0; dots[i].oy = 0; }
    hState = 'idle'; hRaf = 0;
    paintSkin(now, dt); /* frame final = estático exacto */
    return;
  }
  paintSkin(now, dt);
  hRaf = requestAnimationFrame(skinLoop);
}
function startSkinAnim(state, e){
  if(!dots.length || !bctx) return;
  if(!FINE_POINTER || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(e){
    const r = botCanvas.getBoundingClientRect();
    mx = (e.clientX - r.left) * (420 / r.width);
    my = (e.clientY - r.top) * (420 / r.height);
  }
  hState = state; hT0 = performance.now(); lastT = hT0;
  if(!hRaf) hRaf = requestAnimationFrame(skinLoop);
}
if(botWrap && botCanvas){
  botWrap.addEventListener('mouseenter', e => { if(hState !== 'hover') startSkinAnim('hover', e); });
  botWrap.addEventListener('mousemove', e => {
    const r = botCanvas.getBoundingClientRect();
    mx = (e.clientX - r.left) * (420 / r.width);
    my = (e.clientY - r.top) * (420 / r.height);
  });
  botWrap.addEventListener('mouseleave', () => { if(hState === 'hover') startSkinAnim('leave'); });
}
/* hooks de diagnóstico (baratos: solo lectura) */
window.__skinSep = () => { try{ let a = 0; for(let i = 0; i < dots.length; i++) a += Math.abs(dots[i].ox) + Math.abs(dots[i].oy); return a; }catch(e){ return -1; } };
window.__skinNear = (x, y, r) => { try{ let a = 0; for(let i = 0; i < dots.length; i++){ const dx = dots[i].x - x, dy = dots[i].y - y; if(dx*dx + dy*dy < r*r) a += Math.sqrt(dots[i].ox*dots[i].ox + dots[i].oy*dots[i].oy); } return a; }catch(e){ return -1; } };

/* ===== Nombre interactivo: letras que caen y saltan ===== */
const nameEl = document.getElementById('scramble');
if(nameEl && nameEl.dataset.text){
  const nameText = nameEl.dataset.text;
  nameEl.innerHTML = nameText.split('').map((ch, i) =>
    `<span class="ltr" style="--i:${i};background-position:${i*9}% center">${ch}</span>`).join('');
  nameEl.classList.add('hero-name');
  setInterval(() => {
    nameEl.classList.add('wave');
    setTimeout(() => nameEl.classList.remove('wave'), 1200);
  }, 9000);
}

/* ===== Botones magnéticos ===== */
if(FINE_POINTER) document.querySelectorAll('[data-magnet]').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    btn.style.transform = `translate(${(e.clientX - r.left - r.width/2)*.18}px, ${(e.clientY - r.top - r.height/2)*.3}px)`;
  });
  btn.addEventListener('mouseleave', () => btn.style.transform = '');
});

/* ===== Brillo que sigue el cursor en tarjetas ===== */
let shineRaf = 0, shineEv = null;
document.addEventListener('mousemove', e => {
  shineEv = e;
  if(shineRaf) return;
  shineRaf = requestAnimationFrame(() => {
    shineRaf = 0;
    const card = shineEv.target.closest('.shine');
    if(!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (shineEv.clientX - r.left) + 'px');
    card.style.setProperty('--my', (shineEv.clientY - r.top) + 'px');
  });
}, {passive:true});

/* ===== Títulos que se decodifican al pasar el mouse ===== */
const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
document.querySelectorAll('.sec-title').forEach(t => {
  if(t.children.length) return;
  const original = t.textContent;
  let running = false;
  t.addEventListener('mouseenter', () => {
    if(running) return;
    running = true;
    let frame = 0;
    (function step(){
      frame++;
      const reveal = Math.floor(frame * 1.4);
      let out = '';
      for(let i = 0; i < original.length; i++){
        const ch = original[i];
        out += (ch === ' ' || i < reveal) ? ch : GLYPHS[Math.random()*GLYPHS.length|0];
      }
      t.textContent = out;
      if(reveal < original.length) requestAnimationFrame(step);
      else { t.textContent = original; running = false; }
    })();
  });
});

/* ===== Efecto de escritura ===== */
let roles = I18N.en.roles.slice();
const typed = document.getElementById('typed');
let ri = 0, ci = 0, del = false;
(function type(){
  if(!typed) return;
  const word = roles[ri];
  typed.textContent = word.slice(0, ci);
  if(!del && ci < word.length){ ci++; setTimeout(type, 65); }
  else if(!del){ del = true; setTimeout(type, 1600); }
  else if(ci > 0){ ci--; setTimeout(type, 32); }
  else { del = false; ri = (ri + 1) % roles.length; setTimeout(type, 350); }
})();

/* ===== Lightbox ===== */
const lb = document.getElementById('lightbox'), lbContent = document.getElementById('lbContent');
document.getElementById('lbClose').addEventListener('click', () => { lb.classList.remove('open'); lbContent.innerHTML = ''; });
lb.addEventListener('click', e => { if(e.target === lb){ lb.classList.remove('open'); lbContent.innerHTML = ''; } });
addEventListener('keydown', e => { if(e.key === 'Escape'){ lb.classList.remove('open'); lbContent.innerHTML = ''; } });

/* ===== Galería (auto desde carpetas del repo) ===== */
const IMG_EXT = ['png','jpg','jpeg','webp','gif','avif'];
const VID_EXT = ['mp4','webm','m4v','mov'];
const gallery = document.getElementById('gallery');
let galLoaded = false, currentFolder = 'media/modelos';
function emptyState(folder){
  return `<div class="empty">${t('gal_empty_pre')} <code>${folder}</code> ${t('gal_empty_post')}</div>`;
}
async function loadGallery(folder){
  currentFolder = folder; galLoaded = true;
  gallery.innerHTML = `<div class="loading"><span class="spin"></span>${t('loading_gal')} ${t('gal_' + folder.split('/')[1])}…</div>`;
  try{
    const res = await cachedJSON('gal-' + folder, `https://api.github.com/repos/${REPO}/contents/${folder}`);
    const files = (res || []).filter(f => f.type === 'file' &&
      [...IMG_EXT, ...VID_EXT].includes(f.name.split('.').pop().toLowerCase()));
    if(!files.length){ gallery.innerHTML = emptyState(folder); return; }
    gallery.innerHTML = '';
    files.forEach((f, idx) => {
      const ext = f.name.split('.').pop().toLowerCase();
      const isVideo = VID_EXT.includes(ext);
      const card = document.createElement('div');
      card.className = 'media-card shine';
      card.innerHTML = isVideo
        ? `<video src="${f.download_url}" muted loop playsinline preload="metadata"></video><span class="m-type">▶ VIDEO</span>`
        : `<img src="${f.download_url}" alt="${f.name}" loading="lazy"><span class="m-type">IMG</span>`;
      card.addEventListener('click', () => {
        lbContent.innerHTML = isVideo
          ? `<video src="${f.download_url}" controls autoplay loop></video>`
          : `<img src="${f.download_url}" alt="${f.name}">`;
        lb.classList.add('open');
      });
      if(isVideo){
        const v = card.querySelector('video');
        card.addEventListener('mouseenter', () => v.play().catch(()=>{}));
        card.addEventListener('mouseleave', () => { v.pause(); v.currentTime = 0; });
      }
      gallery.appendChild(card);
    });
  }catch(err){
    gallery.innerHTML = `<div class="empty">${t('gal_error')} (${t('gal_' + folder.split('/')[1])}).<br>
      <button class="btn btn-ghost" style="margin-top:14px;padding:10px 22px" onclick="loadGallery('${folder}')">${t('retry')}</button></div>`;
  }
}
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    loadGallery(tab.dataset.folder);
  });
});
loadGallery('media/modelos');

/* ===== Juegos de Vync Studio (auto desde Roblox) ===== */
const gamesGrid = document.getElementById('gamesGrid');
let gamesLoaded = false;
async function loadGames(){
  gamesLoaded = true;
  try{
    const g = await cachedJSON('games', `https://games.roproxy.com/v2/groups/${GROUP_ID}/games?accessFilter=Public&limit=50&sortOrder=Desc`);
    const games = g.data || [];
    if(!games.length){
      gamesGrid.innerHTML = `<div class="empty">🎮 ${t('games_empty')}
        <b><a href="${VYNC_URL}" target="_blank" rel="noopener" style="color:#7ffce0">${t('visit_community')}</a></b>.</div>`;
      return;
    }
    const ids = games.map(x => x.id).join(',');
    const thumbs = await cachedJSON('icons-' + ids, `https://thumbnails.roproxy.com/v1/games/icons?universeIds=${ids}&size=768x432&format=Png&isCircular=false`);
    const iconMap = {};
    (thumbs.data || []).forEach(t => iconMap[t.targetId] = t.state === 'Completed' ? t.imageUrl : null);
    gamesGrid.innerHTML = '';
    games.forEach((game, idx) => {
      const a = document.createElement('a');
      a.className = 'game-card shine';
      a.href = `https://www.roblox.com/games/${game.rootPlace.id}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = `
        <div class="game-thumb">${iconMap[game.id]
          ? `<img src="${iconMap[game.id]}" alt="${game.name}" loading="lazy">`
          : '🎮 ' + t('no_thumb')}</div>
        <div class="game-body"><h3>${game.name}</h3><span>${t('game_play')}</span></div>`;
      gamesGrid.appendChild(a);
    });
  }catch(err){
    gamesGrid.innerHTML = `<div class="empty">${t('games_error')}
      <b><a href="${VYNC_URL}" target="_blank" rel="noopener" style="color:#7ffce0">Vync Studio</a></b>.<br>
      <button class="btn btn-ghost" style="margin-top:14px;padding:10px 22px" onclick="loadGames()">${t('retry')}</button></div>`;
  }
}
loadGames();

/* ===== Proyectos de GitHub (auto) ===== */
const LANG_COLORS = {Lua:'#000080', Luau:'#00a2ff', Python:'#3572A5', JavaScript:'#f1e05a', TypeScript:'#3178c6', HTML:'#e34c26', CSS:'#563d7c', Shell:'#89e051', 'C++':'#f34b7d', 'C#':'#178600', Java:'#b07219', Go:'#00ADD8', Rust:'#dea584'};
const ghGrid = document.getElementById('ghGrid');
let reposLoaded = false;
async function loadRepos(){
  reposLoaded = true;
  try{
    const repos = await cachedJSON('repos', `https://api.github.com/users/${GH_USER}/repos?sort=updated&per_page=100`);
    const list = repos.filter(r => !r.fork && !r.archived).slice(0, 6);
    if(!list.length){ ghGrid.innerHTML = `<div class="empty">${t('gh_empty')}</div>`; return; }
    ghGrid.innerHTML = '';
    list.forEach((r, idx) => {
      const lang = r.language;
      const color = LANG_COLORS[lang] || '#60a5fa';
      const card = document.createElement('a');
      card.className = 'gh-card shine';
      card.href = r.html_url; card.target = '_blank'; card.rel = 'noopener';
      card.innerHTML = `
        <span class="gh-name"><svg viewBox="0 0 16 16"><path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 010-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z"/></svg>${r.name}</span>
        <span class="gh-desc">${r.description ? r.description.replace(/</g,'&lt;') : t('gh_nodesc')}</span>
        <span class="gh-meta">
          ${lang ? `<span><i class="lang-dot" style="background:${color}"></i>${lang}</span>` : ''}
          <span>★ ${r.stargazers_count}</span>
          <span>⎇ ${new Date(r.updated_at).toLocaleDateString(LANG_LOCALE[LANG] || 'en-US',{day:'numeric',month:'short'})}</span>
        </span>`;
      ghGrid.appendChild(card);
    });
  }catch(err){
    ghGrid.innerHTML = `<div class="empty">${t('gh_error')} <b><a href="https://github.com/${GH_USER}" target="_blank" rel="noopener" style="color:#7ffce0">github.com/${GH_USER}</a></b>.<br>
      <button class="btn btn-ghost" style="margin-top:14px;padding:10px 22px" onclick="loadRepos()">${t('retry')}</button></div>`;
  }
}
loadRepos();

/* ===== Año dinámico del footer ===== */
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();

/* ===== Idioma: EN por defecto + ES/PT con botones del footer, guardado en localStorage ===== */
const langBtns = document.querySelectorAll('.lang-btn');
function applyLang(lang, first){
  if(!I18N[lang]) lang = 'en';
  LANG = lang;
  try{ localStorage.setItem('nc51-lang', lang); }catch(e){}
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = I18N[lang][el.dataset.i18n];
    if(typeof v === 'string') el.innerHTML = v;
  });
  const bc = document.getElementById('botCanvas');
  if(bc) bc.setAttribute('aria-label', t('skin_aria'));
  const lbC = document.getElementById('lbClose');
  if(lbC) lbC.setAttribute('aria-label', t('close_aria'));
  const bg = document.getElementById('burger');
  if(bg) bg.setAttribute('aria-label', t('menu_aria'));
  const ls = document.querySelector('.lang-switch');
  if(ls) ls.setAttribute('aria-label', t('lang_aria'));
  roles = I18N[lang].roles.slice();
  ri = 0; ci = 0; del = false;
  langBtns.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  if(!first){
    if(galLoaded) loadGallery(currentFolder);
    if(gamesLoaded) loadGames();
    if(reposLoaded) loadRepos();
  }
}
let savedLang = null;
try{ savedLang = localStorage.getItem('nc51-lang'); }catch(e){}
applyLang(savedLang || 'en', true);
langBtns.forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, false)));
