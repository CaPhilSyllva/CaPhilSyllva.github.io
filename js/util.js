/* Utilitários: escape, datas, toast, modal, popover. */
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* Lista de permissão: https:, mailto:, tel:, âncoras e caminhos relativos simples.
   Bloqueia javascript:, data:, //host, /absoluto, "..", barras invertidas, aspas, parênteses e espaços. */
function safeUrl(u) {
  u = String(u == null ? '' : u).trim();
  if (!u || u.length > 2048) return '';
  if (/^https:\/\/[^\s"'<>`()\\]+$/i.test(u)) return u;
  if (/^mailto:[^\s"'<>`()\\]+$/i.test(u) || /^tel:\+?[0-9()\-. ]+$/i.test(u)) return u;
  if (/^#[\w\-\/]*$/.test(u)) return u;
  if (/^[A-Za-z0-9_.~%\-][A-Za-z0-9_.~%\-\/]*$/.test(u) && !u.split('/').includes('..')) return u;
  return '';
}
function norm(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }

function parseYM(s) { const [y, m] = s.split('-').map(Number); return { y, m: m - 1 }; }
function fmtYM(s) { const { y, m } = parseYM(s); return `${MESES[m]} de ${y}`; }
function monthsBetween(a, b) { // inclusivo, como no LinkedIn
  return (b.y - a.y) * 12 + (b.m - a.m) + 1;
}
function fmtDuration(total) {
  const anos = Math.floor(total / 12), meses = total % 12, p = [];
  if (anos) p.push(plural(anos, 'ano', 'anos'));
  if (meses || !anos) p.push(plural(meses, 'mês', 'meses'));
  return p.join(' ');
}
function today() { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; }
function periodo(inicio, fim) {
  const a = parseYM(inicio), b = fim ? parseYM(fim) : today();
  return `${fmtYM(inicio)} - ${fim ? fmtYM(fim) : 'o momento'} · ${fmtDuration(Math.max(1, monthsBetween(a, b)))}`;
}
function fmtFullDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]}. de ${y}`;
}
function relDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const diff = Math.floor((Date.now() - new Date(y, m - 1, d).getTime()) / 86400000);
  if (diff < 1) return 'hoje';
  if (diff < 7) return diff + ' d';
  if (diff < 30) return Math.floor(diff / 7) + ' sem';
  if (diff < 365) return Math.floor(diff / 30) + (Math.floor(diff / 30) === 1 ? ' mês' : ' meses');
  return Math.floor(diff / 365) + ' a';
}
function hashtag(t) {
  return '#' + t.split(/\s+/).map(w => norm(w).replace(/[^a-z0-9]/g, '')).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('');
}
function isMobileUA() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); }

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
}
function demoToast(what) { toast(`Recurso demonstrativo: ${what}`); }

async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) { /* sem ação */ }
    ta.remove();
  }
  toast(okMsg || 'Copiado para a área de transferência');
}

/* ---------- Modal ---------- */
let lastFocus = null;
function openModal(title, bodyHtml, opts = {}) {
  closeModal();
  lastFocus = document.activeElement;
  const ov = document.getElementById('overlay');
  ov.innerHTML = `
    <div class="backdrop" data-close></div>
    <div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head"><h2 id="modal-title">${esc(title)}</h2>
        <button class="icon-btn" data-close aria-label="Fechar">${icon('x', 22)}</button></div>
      <div class="modal-body">${bodyHtml}</div>
      ${opts.footer ? `<div class="modal-foot">${opts.footer}</div>` : ''}
    </div>`;
  ov.classList.add('open');
  document.body.classList.add('no-scroll');
  ov.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModal));
  const first = ov.querySelector('.modal textarea, .modal a, .modal button:not([data-close])') || ov.querySelector('.modal button');
  if (first) first.focus();
  return ov.querySelector('.modal');
}
function closeModal() {
  const ov = document.getElementById('overlay');
  if (!ov.classList.contains('open')) return;
  ov.classList.remove('open');
  ov.innerHTML = '';
  document.body.classList.remove('no-scroll');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- Popover (painéis e menus) ---------- */
let openPop = null;
function closePopover() {
  if (openPop) { openPop.pop.remove(); openPop.trigger.setAttribute('aria-expanded', 'false'); openPop = null; }
}
/* anchor: elemento com position:relative onde o painel será inserido */
function togglePopover(trigger, anchor, html, cls = '') {
  const same = openPop && openPop.trigger === trigger;
  closePopover();
  if (same) return null;
  const pop = document.createElement('div');
  pop.className = 'popover ' + cls;
  pop.innerHTML = html;
  anchor.appendChild(pop);
  trigger.setAttribute('aria-expanded', 'true');
  openPop = { pop, trigger };
  pop.addEventListener('click', e => { if (e.target.closest('a[href^="#"], [data-pop-close]')) closePopover(); });
  return pop;
}
document.addEventListener('click', e => {
  if (openPop && !openPop.pop.contains(e.target) && !openPop.trigger.contains(e.target)) closePopover();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closePopover(); closeModal(); }
});
