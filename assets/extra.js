/* ===== v4 extras: stats live, showreel, game case, voces, terminal, trail, skill demos ===== */
(function(){
'use strict';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const GROUP_ID = 877730011;
const ROBLOX_USER = 9808241609;
const REPO = 'namecode51x/Portfolio';

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function fmt(n){
  n = Number(n) || 0;
  if(n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if(n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}
function fetchJSON2(url, ms){
  return new Promise(res => {
    const ctrl = new AbortController();
    const tm = setTimeout(() => { ctrl.abort(); res(null); }, ms || 9000);
    fetch(url, {signal: ctrl.signal})
      .then(r => r.ok ? r.json() : null)
      .then(j => { clearTimeout(tm); res(j); })
      .catch(() => { clearTimeout(tm); res(null); });
  });
}
const GAMES_URL = 'https://games.roproxy.com/v2/groups/' + GROUP_ID + '/games?accessFilter=Public&limit=50&sortOrder=Desc';
const THUMB_URL = 'https://thumbnails.roproxy.com/v1/games/icons?universeIds=';
const cacheGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } };
const cacheSet = (k, v, ttl) => { try { localStorage.setItem(k, JSON.stringify({t: Date.now(), v: v})); } catch(e){} };
const cacheFresh = (k, ttl) => { const c = cacheGet(k); return (c && Date.now() - c.t < ttl) ? c.v : null; };

/* ---------- 1. stats del hero ---------- */
const stEls = {
  games: document.getElementById('stGames'),
  visits: document.getElementById('stVisits'),
  repos: document.getElementById('stRepos'),
  members: document.getElementById('stMembers')
};
window.__renderStats = function(d){
  Object.keys(d || {}).forEach(k => { if(stEls[k]) stEls[k].textContent = d[k]; });
};
async function loadStats(){
  const cached = cacheFresh('nc51-stats-v4', 30 * 60 * 1000);
  if(cached){ window.__stats = cached; window.__renderStats(cached); return; }
  const out = { games: '—', visits: '—', repos: '—', members: '—' };
  try{
    const [g, gr, gh] = await Promise.all([
      fetchJSON2(GAMES_URL),
      fetchJSON2('https://groups.roproxy.com/v1/groups/' + GROUP_ID),
      fetchJSON2('https://api.github.com/users/namecode51x')
    ]);
    const games = (g && g.data) ? g.data : [];
    out.games = String(games.length);
    if(games.length){
      const det = await fetchJSON2('https://games.roproxy.com/v1/games?universeIds=' + games.map(x => x.id).join(','));
      const visits = ((det && det.data) || []).reduce((a, d) => a + (d.placeVisits || 0), 0);
      out.visits = fmt(visits);
    } else {
      out.visits = '0';
    }
    if(gr && typeof gr.memberCount === 'number') out.members = fmt(gr.memberCount);
    if(gh && typeof gh.public_repos === 'number') out.repos = String(gh.public_repos);
  }catch(e){}
  window.__stats = out;
  window.__renderStats(out);
  if(out.games !== '—') cacheSet('nc51-stats-v4', out);
}

/* ---------- 2. showreel ---------- */
let reelTimer = 0, reelCur = 0;
window.__buildReel = function(slides){
  const reel = document.getElementById('reel');
  const wrap = document.getElementById('reelSlides');
  const dots = document.getElementById('reelDots');
  const cap = document.getElementById('reelCaption');
  if(!reel || !wrap || !dots || !cap) return;
  if(!slides || !slides.length){ reel.hidden = true; return; }
  reel.hidden = false;
  wrap.innerHTML = ''; dots.innerHTML = '';
  slides.forEach((s, i) => {
    const d = document.createElement('div');
    d.className = 'reel-slide' + (i === 0 ? ' on' : '');
    d.innerHTML = s.video
      ? '<video src="' + esc(s.video) + '" muted loop playsinline preload="metadata"></video>'
      : '<img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" loading="lazy">';
    wrap.appendChild(d);
    const dot = document.createElement('i');
    dot.addEventListener('click', () => show(i));
    dots.appendChild(dot);
  });
  function show(i){
    reelCur = i;
    Array.from(wrap.children).forEach((el, j) => el.classList.toggle('on', j === i));
    Array.from(dots.children).forEach((el, j) => el.classList.toggle('on', j === i));
    const s = slides[i];
    cap.innerHTML = '<span>' + esc(s.name) + '</span>' + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '');
    const v = wrap.children[i].querySelector('video');
    Array.from(wrap.querySelectorAll('video')).forEach(x => { if(x !== v) x.pause(); });
    if(v){ v.currentTime = 0; v.play().catch(() => {}); }
  }
  window.__reelShow = show;
  function cycle(){ show((reelCur + 1) % slides.length); }
  function arm(){ clearInterval(reelTimer); if(!REDUCED) reelTimer = setInterval(cycle, 4600); }
  const frame = document.getElementById('reelFrame');
  if(frame){
    frame.addEventListener('mouseenter', () => clearInterval(reelTimer));
    frame.addEventListener('mouseleave', arm);
  }
  arm();
  show(0);
};
async function loadReel(){
  try{
    const g = await fetchJSON2(GAMES_URL);
    const games = (g && g.data) ? g.data : [];
    if(games.length){
      const ids = games.map(x => x.id).join(',');
      const [th, det] = await Promise.all([
        fetchJSON2(THUMB_URL + ids + '&size=768x432&format=Png&isCircular=false'),
        fetchJSON2('https://games.roproxy.com/v1/games?universeIds=' + ids)
      ]);
      const map = {};
      ((th && th.data) || []).forEach(x => { if(x.state === 'Completed') map[x.targetId] = x.imageUrl; });
      const detMap = {};
      ((det && det.data) || []).forEach(d => { detMap[d.id] = d; });
      const slides = games.filter(x => map[x.id]).map(x => ({
        img: map[x.id],
        name: x.name,
        sub: detMap[x.id] ? fmt(detMap[x.id].placeVisits || 0) + ' ' + t('reel_visits') : '',
        href: 'https://www.roblox.com/games/' + x.rootPlace.id
      }));
      if(slides.length){ window.__buildReel(slides); return; }
    }
  }catch(e){}
  try{
    const folders = ['media/modelos', 'media/construcciones', 'media/sistemas'];
    const slides = [];
    for(const f of folders){
      const res = await fetchJSON2('https://api.github.com/repos/' + REPO + '/contents/' + f, 7000);
      ((res || []).filter(x => x.type === 'file')).forEach(x => {
        const ext = (x.name.split('.').pop() || '').toLowerCase();
        if(['mp4', 'webm', 'm4v', 'mov'].includes(ext)){
          slides.push({video: x.download_url, name: x.name.replace(/\.[^.]+$/, ''), sub: '', href: x.html_url});
        }
      });
    }
    if(slides.length){ window.__buildReel(slides.slice(0, 8)); return; }
  }catch(e){}
  window.__buildReel(null);
}

/* ---------- 3. caso de juego (auto cuando exista) ---------- */
async function loadGameCase(){
  const el = document.getElementById('gameCase');
  if(!el) return;
  try{
    const g = await fetchJSON2(GAMES_URL);
    const games = (g && g.data) || [];
    if(!games.length) return;
    const ids = games.map(x => x.id).join(',');
    const det = await fetchJSON2('https://games.roproxy.com/v1/games?universeIds=' + ids);
    const d = ((det && det.data) || [])[0];
    if(!d) return;
    const th = await fetchJSON2(THUMB_URL + d.id + '&size=768x432&format=Png&isCircular=false');
    const img = (th && th.data && th.data[0] && th.data[0].state === 'Completed') ? th.data[0].imageUrl : '';
    el.hidden = false;
    el.innerHTML =
      (img ? '<img src="' + esc(img) + '" alt="' + esc(d.name) + '" loading="lazy">' : '') +
      '<div class="gc-body">' +
        '<span class="feat-chip">' + esc(d.name) + '</span>' +
        '<p class="gc-stats">' + fmt(d.placeVisits || 0) + ' ' + t('reel_visits') + ' · ' + fmt(d.favoritedCount || 0) + ' ★</p>' +
        '<a class="feat-link" href="https://www.roblox.com/games/' + d.rootPlace.id + '" target="_blank" rel="noopener">' + t('case_play') + '</a>' +
      '</div>';
  }catch(e){}
}

/* ---------- 4. voces (testimonios auto) ---------- */
window.__renderTestimonials = function(items){
  const sec = document.getElementById('voces');
  const grid = document.getElementById('tesGrid');
  if(!sec || !grid || !Array.isArray(items)) return false;
  const real = items.filter(x => x && x.quote && x.name && !x.placeholder);
  if(!real.length) return false;
  grid.innerHTML = real.slice(0, 3).map(x =>
    '<figure class="tes-card">' +
      '<q>' + esc(x.quote) + '</q>' +
      '<figcaption class="who">' +
        '<span class="av">' + esc((x.name[0] || '?').toUpperCase()) + '</span>' +
        '<span><b>' + esc(x.name) + '</b><small>' + esc(x.role || '') + '</small></span>' +
      '</figcaption>' +
    '</figure>'
  ).join('');
  sec.hidden = false;
  return true;
};
fetch('assets/testimonials.json')
  .then(r => r.ok ? r.json() : null)
  .then(j => { if(j && j.items) window.__renderTestimonials(j.items); })
  .catch(() => {});

/* ---------- 5. terminal interactiva ---------- */
const panel = document.getElementById('termPanel');
const tout = document.getElementById('termOut');
const tinput = document.getElementById('termInput');
const tform = document.getElementById('termForm');
function tOpen(){
  panel.hidden = false;
  if(!tout.childNodes.length) banner();
  setTimeout(() => tinput.focus(), 60);
}
function tClose(){ panel.hidden = true; }
function tprint(txt, cls){
  const d = document.createElement('div');
  if(cls) d.className = cls;
  d.textContent = txt;
  tout.appendChild(d);
  tout.scrollTop = tout.scrollHeight;
}
function banner(){
  tprint('NameCode51 shell — v4.0', 'sky');
  tprint('commands: help · whoami · games · skills · contact · vync · lang <es|en|pt> · clear · exit', 'dim');
}
const CMDS = {
  help(){ tprint('help · whoami · games · skills · contact · vync · lang <es|en|pt> · clear · exit', 'ok'); },
  whoami(){ tprint('NameCode51 — Roblox game developer · founder of Vync Studio'); },
  games(){
    const s = window.__stats || {};
    tprint('games: ' + (s.games || '—') + ' · visits: ' + (s.visits || '—') + '  (live, see /work)');
  },
  skills(){ tprint('Luau · Python · Blender · GUI design · + Rust & TypeScript side-quests'); },
  contact(){ tprint('Discord: zok.1 · github.com/namecode51x', 'ok'); },
  vync(){
    const s = window.__stats || {};
    tprint('Vync Studio — my dev community on Roblox' + (s.members && s.members !== '—' ? ' · ' + s.members + ' members' : ''));
  },
  clear(){ tout.innerHTML = ''; },
  exit(){ tClose(); },
  lang(arg){
    const l = (arg || '').trim().toLowerCase();
    if(['es', 'en', 'pt'].includes(l) && typeof applyLang === 'function'){
      applyLang(l);
      tprint('language → ' + l, 'ok');
    } else {
      tprint('usage: lang <es|en|pt>', 'warn');
    }
  },
  sudo(arg){
    if((arg || '').trim().toLowerCase() === 'hire me'){
      tprint('permission granted — opening contact…', 'ok');
      const c = document.getElementById('contacto');
      if(c) c.scrollIntoView({behavior: REDUCED ? 'auto' : 'smooth'});
    } else {
      tprint('guest is not in the sudoers file. This incident will be reported.', 'warn');
    }
  }
};
tform.addEventListener('submit', e => {
  e.preventDefault();
  const raw = tinput.value.trim();
  tinput.value = '';
  if(!raw) return;
  tprint('guest@nc51:~$ ' + raw, 'dim');
  const parts = raw.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const fn = CMDS[cmd];
  if(fn) fn(parts.slice(1).join(' '));
  else tprint('command not found: ' + cmd + ' — try "help"', 'warn');
});
document.getElementById('termFab').addEventListener('click', () => panel.hidden ? tOpen() : tClose());
document.getElementById('termClose').addEventListener('click', tClose);
document.addEventListener('keydown', e => {
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if(e.key === '`' && !/INPUT|TEXTAREA/.test(tag)){
    e.preventDefault();
    panel.hidden ? tOpen() : tClose();
  }
  if(e.key === 'Escape' && !panel.hidden) tClose();
});

/* ---------- 6. estela de puntos ---------- */
(function trail(){
  if(!FINE || REDUCED) return;
  const c = document.createElement('canvas');
  c.id = 'dotTrail';
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  let W = 0, H = 0;
  function size(){ W = c.width = innerWidth; H = c.height = innerHeight; }
  size();
  addEventListener('resize', size);
  const dots = [];
  const COLORS = ['#64ffda', '#60a5fa', '#818cf8', '#e0f2fe'];
  let lx = -99, ly = -99;
  addEventListener('mousemove', e => {
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if(dx * dx + dy * dy < 324) return;
    lx = e.clientX; ly = e.clientY;
    dots.push({
      x: e.clientX, y: e.clientY,
      r: 1.4 + Math.random() * 1.9,
      a: .5,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      vx: (Math.random() - .5) * .5,
      vy: -.35 - Math.random() * .4,
      born: performance.now()
    });
    if(dots.length > 140) dots.shift();
  }, {passive: true});
  (function loop(now){
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);
    for(let i = dots.length - 1; i >= 0; i--){
      const o = dots[i];
      const life = (now - o.born) / 700;
      if(life >= 1){ dots.splice(i, 1); continue; }
      o.x += o.vx; o.y += o.vy;
      ctx.globalAlpha = o.a * (1 - life);
      ctx.fillStyle = o.c;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * (1 - life * .6), 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  })(performance.now());
})();

/* ---------- 7. micro-demos en skills ---------- */
(function skillDemos(){
  if(!FINE || REDUCED) return;
  const luau = document.getElementById('skLuau');
  if(luau){
    const demo = document.createElement('div');
    demo.className = 'sk-demo';
    demo.innerHTML = '<span class="prompt">luau&gt;</span><code class="sk-typed"></code>';
    luau.appendChild(demo);
    const typed = demo.querySelector('.sk-typed');
    const LINES = [
      'task.wait(.1) print("hello, world")',
      'remote:FireServer("levelUp", xp)',
      'DataStore:SetAsync(uid, save)',
      'if hit.Parent:FindFirstChild("Humanoid") then'
    ];
    let li = 0, t0 = 0, raf = 0;
    function tick(now){
      if(!t0) t0 = now;
      const line = LINES[li % LINES.length];
      const n = Math.min(((now - t0) / 38) | 0, line.length);
      typed.textContent = line.slice(0, n);
      if(n >= line.length && now - t0 > 2600){ t0 = now; li++; typed.textContent = ''; }
      raf = requestAnimationFrame(tick);
    }
    luau.addEventListener('mouseenter', () => { if(!raf) raf = requestAnimationFrame(tick); });
    luau.addEventListener('mouseleave', () => { cancelAnimationFrame(raf); raf = 0; t0 = 0; typed.textContent = ''; });
  }
  const blender = document.getElementById('skBlender');
  if(blender){
    const cube = document.createElement('div');
    cube.className = 'sk-cube';
    cube.innerHTML = '<div class="wrap3d"><i class="f f1"></i><i class="f f2"></i><i class="f f3"></i></div>';
    blender.appendChild(cube);
  }
})();

/* ---------- init ---------- */
loadStats();
loadReel();
loadGameCase();
window.__extraReady = true;
})();
