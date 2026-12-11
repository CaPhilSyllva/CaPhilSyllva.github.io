/* Inicialização, rotas e ações. */
const DATA_FILES = ['perfil', 'experiencia', 'formacao', 'competencias', 'projetos', 'feed'];
let searchIndex = [];

async function loadData() {
  const out = {};
  await Promise.all(DATA_FILES.map(async n => {
    const r = await fetch(`data/${n}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`Falha ao carregar data/${n}.json (${r.status})`);
    out[n] = await r.json();
  }));
  return out;
}

/* ---------- Rotas: #/ | #/feed/<id> | #/perfil[/<secao>] | #/rede | #/vagas ---------- */
function parseRoute() {
  const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
  return { name: parts[0] || 'home', arg: parts[1] || '' };
}
function render() {
  closePopover(); closeModal();
  const { name, arg } = parseRoute();
  const view = document.getElementById('view');
  let html, nav = 'home', title = D.perfil.nome;
  switch (name) {
    case 'perfil': html = viewProfile(); nav = 'eu'; title = `${D.perfil.nome} | Perfil`; break;
    case 'rede': html = viewNetwork(); nav = 'rede'; title = 'Minha rede | Cauã Network'; break;
    case 'vagas': html = viewJobs(); nav = 'vagas'; title = 'Vagas | Cauã Network'; break;
    default: html = viewHome(); title = `${D.perfil.nome} | Cauã Network`;
  }
  view.innerHTML = html;
  applyBackgrounds(view);
  document.title = title;
  document.querySelectorAll('.nav-item').forEach(li => li.classList.toggle('active', li.dataset.nav === nav));
  const target = (name === 'perfil' && arg) ? document.getElementById(arg)
    : (name === 'feed' && arg) ? document.getElementById('post-' + arg) : null;
  if (target) {
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
    if (name === 'feed') target.classList.add('flash');
  } else {
    window.scrollTo(0, 0);
  }
}

/* Imagens de fundo via CSSOM (a CSP não permite atributos style inline). */
function applyBackgrounds(root) {
  root.querySelectorAll('[data-bg]').forEach(el => {
    const u = safeUrl(el.dataset.bg);
    if (u) el.style.backgroundImage = 'url(' + JSON.stringify(u) + ')';
  });
}

/* ---------- Ações (delegação de eventos) ---------- */
const ACTIONS = {
  contact(el, e) { e.preventDefault(); closePopover(); openContactModal(); },
  'contact-link'(el, e) {
    // Em computadores sem aplicativo de telefone, o link tel: não faz nada visível; mostramos o número.
    if (el.dataset.tipo === 'tel' && !isMobileUA()) { e.preventDefault(); openContactModal(); }
  },
  'resume-menu'(el) {
    togglePopover(el, el.parentElement, resumeMenuHtml(), 'menu-pop');
  },
  'msg-panel'(el) { togglePopover(el, el.parentElement, msgPanel(), 'panel-pop'); },
  'notif-panel'(el) { togglePopover(el, el.parentElement, notifPanel(), 'panel-pop'); },
  'me-menu'(el) { togglePopover(el, el.parentElement, meMenu(), 'panel-pop right'); },
  compose(el, e) { e.preventDefault(); closePopover(); openComposer(); },
  copy(el) { copyText(el.dataset.copy); },
  demo(el) { demoToast(el.dataset.demo); },
  'see-more'(el) {
    el.previousElementSibling.classList.remove('clamp');
    el.remove();
  },
  like(el) {
    const post = el.closest('.post');
    setReaction(post, post.dataset.r ? null : 'Gostei');
  },
  react(el) { setReaction(el.closest('.post'), el.dataset.r); },
  comment(el) {
    const c = el.closest('.post').querySelector('.comments');
    c.hidden = !c.hidden;
    if (!c.hidden) c.querySelector('input').focus();
  },
  repost() { demoToast('repostagens não são salvas neste site.'); },
  share(el) {
    const id = el.closest('.post').dataset.id;
    copyText(location.href.split('#')[0] + '#/feed/' + id, 'Link da publicação copiado');
  },
  'post-menu'(el) {
    const id = el.dataset.id;
    const pop = togglePopover(el, el.parentElement, `<div class="menu"><button class="menu-item" data-action="share-link" data-id="${esc(id)}">${icon('link', 18)} Copiar link da publicação</button></div>`, 'menu-pop right');
    return pop;
  },
  'share-link'(el) {
    copyText(location.href.split('#')[0] + '#/feed/' + el.dataset.id, 'Link da publicação copiado');
    closePopover();
  }
};

const REACT_CLASS = { 'Gostei': 'r-like', 'Parabéns': 'r-clap', 'Apoio': 'r-love', 'Genial': 'r-idea' };
let reactHintShown = false;
function setReaction(post, r) {
  const btn = post.querySelector('[data-action="like"]');
  const stats = post.querySelector('.post-stats');
  Object.values(REACT_CLASS).forEach(c => btn.classList.remove(c));
  if (r) {
    post.dataset.r = r;
    btn.classList.add(REACT_CLASS[r]);
    btn.innerHTML = `<span class="emo">${REACTS[r]}</span><span>${r}</span>`;
    stats.hidden = false;
    stats.innerHTML = `<span class="emo">${REACTS[r]}</span> Você reagiu`;
    if (!reactHintShown) { reactHintShown = true; toast('As reações são apenas visuais e não são salvas.'); }
  } else {
    delete post.dataset.r;
    btn.innerHTML = `${icon('like', 20)}<span>Gostei</span>`;
    stats.hidden = true;
  }
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.tagName === 'INPUT') return;
  const fn = ACTIONS[el.dataset.action];
  if (fn) fn(el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.action === 'comment-input') {
    e.preventDefault();
    demoToast('comentários não são salvos neste site.');
    e.target.value = '';
  }
});

/* ---------- Pesquisa ---------- */
function initSearch() {
  const input = document.getElementById('search');
  const box = document.getElementById('search-results');
  const run = () => {
    const q = norm(input.value.trim());
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const hits = searchIndex.filter(i => norm(i.n + ' ' + i.s + ' ' + (i.extra || '') + ' ' + i.t).includes(q)).slice(0, 8);
    box.hidden = false;
    box.innerHTML = hits.length
      ? hits.map(h => `<a href="${esc(h.h)}" class="sr"><span class="sr-t">${esc(h.t)}</span><b>${esc(h.n)}</b><small>${esc(h.s)}</small></a>`).join('')
      : `<div class="sr-empty">Nenhum resultado para “${esc(input.value)}”.</div>`;
  };
  input.addEventListener('input', run);
  input.addEventListener('focus', run);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const a = box.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); input.blur(); box.hidden = true; } }
    if (e.key === 'Escape') { box.hidden = true; input.blur(); }
  });
  box.addEventListener('click', () => { box.hidden = true; input.value = ''; });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) box.hidden = true; });
}

/* ---------- Início ---------- */
async function init() {
  const view = document.getElementById('view');
  try {
    D = await loadData();
  } catch (err) {
    const local = location.protocol === 'file:';
    view.innerHTML = `<div class="card sec error"><h2>Não foi possível carregar os dados</h2>
      <p>${local ? 'O navegador bloqueia a leitura de arquivos JSON ao abrir o index.html diretamente (file://). Para testar no seu computador, rode um servidor local na pasta do projeto, por exemplo: <code>python -m http.server 8000</code>, e abra <code>http://localhost:8000</code>. No GitHub Pages isso funciona normalmente.' : esc(err.message)}</p></div>`;
    return;
  }
  document.getElementById('nav').innerHTML = navHtml();
  document.getElementById('footer').innerHTML = footerHtml();
  searchIndex = buildSearchIndex();
  initSearch();
  window.addEventListener('hashchange', render);
  render();
}
init();
