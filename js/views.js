/* Telas e componentes. Todos os dados vêm de D (carregado de /data/*.json). */
let D = {};

/* ================= Helpers ================= */
const httpsUrl = u => { const v = safeUrl(u); return /^https:\/\//i.test(v) ? v : ''; };
const photo = (cls = '', size = 48) =>
  `<img class="avatar ${cls}" src="${esc(safeUrl(D.perfil.foto))}" width="${size}" height="${size}" alt="Foto de ${esc(D.perfil.nome)}">`;

function contatoPrincipal() {
  const c = D.perfil.contato;
  if (c.email) return { href: 'mailto:' + c.email, tipo: 'email' };
  if (c.telefoneLink) return { href: 'tel:' + c.telefoneLink, tipo: 'tel' };
  return null;
}
function contactBtn(cls = 'btn btn-primary', label = 'Entrar em contato') {
  const p = contatoPrincipal();
  if (!p) return `<button class="${cls}" data-action="contact">${label}</button>`;
  return `<a class="${cls}" href="${esc(p.href)}" data-action="contact-link" data-tipo="${p.tipo}">${label}</a>`;
}
function cvLinks(cv, small = true) {
  const c = small ? 'btn btn-outline btn-sm' : 'btn btn-outline';
  return `<a class="${c}" href="${esc(safeUrl(cv.arquivo))}" target="_blank" rel="noopener noreferrer">${icon('eye', 16)} Visualizar</a>
          <a class="btn btn-primary ${small ? 'btn-sm' : ''}" href="${esc(safeUrl(cv.arquivo))}" download="${esc(cv.nomeDownload)}">${icon('download', 16)} Baixar</a>`;
}
function resumeMenuBtn(cls = 'btn btn-outline') {
  return `<span class="pop-anchor"><button class="${cls}" data-action="resume-menu" aria-haspopup="true" aria-expanded="false">Baixar currículo ${icon('chevron', 16)}</button></span>`;
}
function resumeMenuHtml() {
  return `<div class="menu"><div class="menu-title">Currículos em PDF</div>${D.perfil.curriculos.map(cv => `
    <div class="menu-cv"><div><b>${esc(cv.titulo)}</b><span>${esc(cv.subtitulo)}</span></div>
    <div class="menu-actions">${cvLinks(cv)}</div></div>`).join('')}</div>`;
}
function logoBox(sigla, cls = '') { return `<span class="logo-box ${cls}" aria-hidden="true">${esc(sigla)}</span>`; }

function stats() {
  const cargos = D.experiencia.reduce((n, e) => n + e.cargos.length, 0);
  const certOk = D.formacao.certificacoes.filter(c => c.status === 'concluido').length;
  const certAnd = D.formacao.certificacoes.filter(c => c.status === 'andamento').length;
  const skills = D.competencias.categorias.reduce((n, c) => n + c.itens.length, 0);
  return { cargos, certOk, certAnd, skills, projetos: D.projetos.length };
}
function paragraphs(arr) { return arr.map(p => `<p>${esc(p)}</p>`).join(''); }
function sec(id, title, inner, action = '') {
  return `<section class="card sec" id="${id}"><div class="sec-head"><h2>${title}</h2>${action}</div>${inner}</section>`;
}
function demoBanner(text) {
  return `<div class="demo-note">${icon('info', 18)}<span><b>Recurso demonstrativo.</b> ${esc(text)}</span></div>`;
}

/* ================= Cartões laterais ================= */
function miniProfile() {
  const p = D.perfil, s = stats();
  return `<section class="card mini">
    <div class="mini-cover" data-bg="${esc(safeUrl(p.capa))}"></div>
    <a class="mini-avatar" href="#/perfil" aria-label="Ver perfil">${photo('', 72)}</a>
    <div class="mini-body">
      <a class="mini-name" href="#/perfil">${esc(p.nome)}</a>
      <p class="mini-head">${esc(p.headline)}</p>
      <p class="mini-loc">${esc(p.localizacao)}</p>
    </div>
    <div class="mini-stats">
      <a href="#/perfil/experiencia"><span>Cargos</span><b>${s.cargos}</b></a>
      <a href="#/perfil/projetos"><span>Projetos</span><b>${s.projetos}</b></a>
      <a href="#/perfil/certificacoes"><span>Certificações concluídas</span><b>${s.certOk}</b></a>
    </div>
  </section>`;
}
function shortcuts() {
  const L = [['user', 'Perfil', '#/perfil'], ['folder', 'Projetos', '#/perfil/projetos'], ['award', 'Certificações', '#/perfil/certificacoes'], ['file', 'Currículos', '#/perfil/curriculos'], ['phone', 'Contato', '#/perfil/contato']];
  return `<section class="card shortcuts"><h3>Atalhos</h3>${L.map(([i, t, h]) => `<a href="${h}">${icon(i, 18)}<span>${t}</span></a>`).join('')}</section>`;
}
function sideCards() {
  const p = D.perfil, c = p.contato, cert = D.formacao.certificacoes;
  const gh = httpsUrl(c.github);
  const ok = cert.filter(x => x.status === 'concluido');
  const and = cert.filter(x => x.status === 'andamento');
  return `
  <section class="card side-card"><h3>Apresentação</h3><p class="side-text">${esc(p.sobre[0])}</p><a class="link-more" href="#/perfil/sobre">Ver perfil completo</a></section>
  <section class="card side-card"><h3>Competências em destaque</h3><div class="chips">${D.competencias.destaques.map(s => `<a class="chip" href="#/perfil/competencias">${esc(s)}</a>`).join('')}</div></section>
  <section class="card side-card"><h3>Projetos relevantes</h3>${D.projetos.map(pr => `
    <a class="side-proj" href="#/perfil/projetos"><img src="${esc(safeUrl(pr.imagem))}" alt="" width="56" height="56"><span><b>${esc(pr.nome)}</b><small>${esc(pr.subtitulo)}</small></span></a>`).join('')}</section>
  <section class="card side-card"><h3>Certificações</h3>
    <ul class="side-list">${ok.slice(0, 4).map(x => `<li>${icon('check', 16, 'ok')}<span>${esc(x.titulo)}${x.emissor ? ` <small>· ${esc(x.emissor)}</small>` : ''}</span></li>`).join('')}</ul>
    <p class="side-sub">${and.length} em andamento: ${and.map(x => esc(x.titulo)).join(', ')}.</p>
    <a class="link-more" href="#/perfil/certificacoes">Ver todas</a></section>
  <section class="card side-card"><h3>Contato</h3>
    <ul class="side-list contact">
      ${c.telefone ? `<li>${icon('phone', 16)}<a href="tel:${esc(c.telefoneLink)}">${esc(c.telefone)}</a></li>` : ''}
      ${c.email ? `<li>${icon('mail', 16)}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ''}
      ${gh ? `<li>${icon('github', 16)}<a href="${esc(gh)}" target="_blank" rel="noopener noreferrer">${esc(gh.replace(/^https:\/\//, ''))}</a></li>` : ''}
      <li>${icon('pin', 16)}<span>${esc(c.localizacao)}</span></li>
    </ul></section>`;
}

/* ================= Feed ================= */
const REACTS = { 'Gostei': '👍', 'Parabéns': '👏', 'Apoio': '💙', 'Genial': '💡' };

function postHtml(po) {
  const p = D.perfil;
  const long = po.texto.length > 210;
  const tag = hashtag(po.tema);
  return `<article class="card post" id="post-${esc(po.id)}" data-id="${esc(po.id)}">
    <div class="post-head">
      <a href="#/perfil">${photo('', 48)}</a>
      <div class="post-who">
        <a class="post-name" href="#/perfil">${esc(p.nome)}</a>
        <span class="post-sub">${esc(p.headline)}</span>
        <span class="post-time" title="${esc(fmtFullDate(po.data))}">${esc(relDate(po.data))} • ${icon('globe', 12)}</span>
      </div>
      <span class="pop-anchor"><button class="icon-btn" data-action="post-menu" data-id="${esc(po.id)}" aria-label="Mais opções" aria-haspopup="true" aria-expanded="false">${icon('more', 20)}</button></span>
    </div>
    ${po.demo ? `<div class="demo-tag">${icon('info', 14)} Exemplo demonstrativo</div>` : ''}
    <div class="post-text ${long ? 'clamp' : ''}">${esc(po.texto)} <span class="hashtag">${esc(tag)}</span></div>
    ${long ? `<button class="see-more" data-action="see-more">…ver mais</button>` : ''}
    ${po.imagem ? `<img class="post-img" src="${esc(safeUrl(po.imagem))}" alt="Imagem da publicação: ${esc(po.tema)}" loading="lazy">` : ''}
    <div class="post-stats" hidden></div>
    <div class="post-actions">
      <div class="react-wrap">
        <div class="picker" role="group" aria-label="Reações">${Object.entries(REACTS).map(([n, e]) => `<button data-action="react" data-r="${n}" title="${n}" aria-label="${n}">${e}</button>`).join('')}</div>
        <button class="act" data-action="like">${icon('like', 20)}<span>Gostei</span></button>
      </div>
      <button class="act" data-action="comment">${icon('comment', 20)}<span>Comentar</span></button>
      <button class="act" data-action="repost">${icon('repeat', 20)}<span>Repostar</span></button>
      <button class="act" data-action="share">${icon('send', 20)}<span>Compartilhar</span></button>
    </div>
    <div class="comments" hidden>
      ${(po.comentarios || []).map(c => `<div class="comment"><span class="avatar ph-anon" aria-hidden="true">${icon('user', 18)}</span><div class="c-bubble"><b>${esc(c.autor)}</b><p>${esc(c.texto)}</p></div></div>`).join('')}
      <div class="comment-box">${photo('', 32)}<input type="text" placeholder="Adicionar comentário…" data-action="comment-input" aria-label="Adicionar comentário"></div>
    </div>
  </article>`;
}
function composer() {
  return `<section class="card composer">
    <div class="composer-top">${photo('', 48)}<button class="composer-btn" data-action="compose">Começar publicação</button></div>
    <div class="composer-actions">
      <button data-action="compose">${icon('image', 20, 'c-blue')}<span>Mídia</span></button>
      <button data-action="compose">${icon('calendar', 20, 'c-amber')}<span>Evento</span></button>
      <button data-action="compose">${icon('file', 20, 'c-red')}<span>Artigo</span></button>
    </div>
  </section>`;
}
function feedHtml() {
  const posts = [...D.feed].sort((a, b) => b.data.localeCompare(a.data));
  return `<div class="feed-sort"><hr><span>Classificar por: <b>Recentes</b></span></div>${posts.map(postHtml).join('')}`;
}

/* ================= Telas ================= */
function viewHome() {
  return `<div class="layout home">
    <aside class="col-left">${miniProfile()}${shortcuts()}</aside>
    <section class="col-main">${composer()}${feedHtml()}</section>
    <aside class="col-right">${sideCards()}</aside>
  </div>`;
}

/* ---- Perfil ---- */
function profileHeader() {
  const p = D.perfil, s = stats();
  const emp = D.experiencia[0], form = D.formacao.formacao[0];
  const disp = p.disponibilidade && p.disponibilidade.ativo
    ? `<div class="open-box"><b>${esc(p.disponibilidade.texto || 'Aberto a oportunidades')}</b><span>Perfis de vaga: ${p.curriculos.map(c => esc(c.titulo)).join(' · ')}</span></div>` : '';
  return `<section class="card profile-head">
    <div class="cover" data-bg="${esc(safeUrl(p.capa))}" role="img" aria-label="Imagem de capa"></div>
    <div class="ph-body">
      <img class="ph-avatar avatar" src="${esc(safeUrl(p.foto))}" width="152" height="152" alt="Foto de ${esc(p.nome)}">
      <div class="ph-orgs">
        <a href="#/perfil/experiencia">${logoBox(emp.sigla)}<span>${esc(emp.empresa)}</span></a>
        <a href="#/perfil/formacao">${logoBox(form.sigla)}<span>${esc(form.instituicao)}</span></a>
      </div>
      <h1>${esc(p.nome)}</h1>
      <p class="ph-headline">${esc(p.headline)}</p>
      <p class="ph-meta">${esc(p.localizacao)} · <a href="#/perfil/contato" data-action="contact">Informações de contato</a></p>
      <p class="ph-stats"><a href="#/perfil/projetos">${plural(s.projetos, 'projeto', 'projetos')}</a> · <a href="#/perfil/certificacoes">${plural(s.certOk, 'certificação concluída', 'certificações concluídas')}</a></p>
      ${disp}
      <div class="ph-actions">
        ${contactBtn()}
        ${resumeMenuBtn()}
        <a class="btn btn-ghost" href="#/perfil/projetos">Ver projetos</a>
      </div>
    </div>
  </section>`;
}
function activitySection() {
  const posts = [...D.feed].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 3);
  return sec('atividade', 'Atividade', `
    <p class="sec-sub">Publicações do feed${posts.some(x => x.demo) ? ' (exemplos demonstrativos)' : ''}</p>
    <div class="act-list">${posts.map(po => `<a class="act-item" href="#/feed/${esc(po.id)}"><span class="act-tema">${esc(po.tema)}${po.demo ? ' · exemplo' : ''}</span><span class="act-text">${esc(po.texto)}</span><span class="act-time">${esc(relDate(po.data))}</span></a>`).join('')}</div>`,
    '') + '';
}
function experienceSection() {
  const items = D.experiencia.map(e => {
    const starts = e.cargos.map(c => parseYM(c.inicio));
    const ends = e.cargos.map(c => c.fim ? parseYM(c.fim) : today());
    const first = starts.reduce((a, b) => (a.y * 12 + a.m <= b.y * 12 + b.m ? a : b));
    const last = ends.reduce((a, b) => (a.y * 12 + a.m >= b.y * 12 + b.m ? a : b));
    const total = fmtDuration(monthsBetween(first, last));
    const cargos = e.cargos.map(c => `
      <div class="role">
        <span class="role-dot"></span>
        <h4>${esc(c.cargo)}</h4>
        <p class="muted">${esc(periodo(c.inicio, c.fim))}</p>
        <ul class="bullets">${c.responsabilidades.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        ${c.resultado ? `<div class="result"><b>Resultado relevante</b><p>${esc(c.resultado)}</p></div>` : ''}
        ${c.competencias && c.competencias.length ? `<p class="role-skills">${icon('award', 16)}<span><b>Competências:</b> ${c.competencias.map(esc).join(' · ')}</span></p>` : ''}
      </div>`).join('');
    return `<div class="exp">
      <div class="exp-head">${logoBox(e.sigla, 'lg')}<div><h3>${esc(e.empresa)}</h3><p class="muted">${esc(fmtYM(e.cargos[e.cargos.length - 1].inicio))} - ${e.cargos.some(c => !c.fim) ? 'o momento' : esc(fmtYM(e.cargos[0].fim))} · ${esc(total)}</p></div></div>
      <div class="roles">${cargos}</div>
    </div>`;
  }).join('');
  return sec('experiencia', 'Experiência', items);
}
function educationSection() {
  const items = D.formacao.formacao.map(f => `
    <div class="edu">${logoBox(f.sigla, 'lg')}<div><h3>${esc(f.instituicao)}</h3><p>${esc(f.curso)}</p><p class="muted">${esc(f.periodo)}${f.status ? ` · <span class="pill ${f.status === 'Em andamento' ? 'pill-amber' : ''}">${esc(f.status)}</span>` : ''}</p></div></div>`).join('');
  return sec('formacao', 'Formação acadêmica', items);
}
function certSection() {
  const row = c => `<div class="cert">${logoBox('', 'lg icon-box').replace('></span>', `>${icon('award', 22)}</span>`)}<div><h3>${esc(c.titulo)}</h3>${c.emissor ? `<p>${esc(c.emissor)}</p>` : ''}</div>
    <span class="pill ${c.status === 'concluido' ? 'pill-green' : 'pill-amber'}">${c.status === 'concluido' ? 'Concluído' : 'Em andamento'}</span></div>`;
  const ok = D.formacao.certificacoes.filter(c => c.status === 'concluido');
  const and = D.formacao.certificacoes.filter(c => c.status === 'andamento');
  return sec('certificacoes', 'Certificações e cursos', `
    <h3 class="sub-h">Concluídos</h3>${ok.map(row).join('')}
    <h3 class="sub-h">Em andamento</h3>${and.map(row).join('')}`);
}
function projectsSection() {
  const cards = D.projetos.map(pr => `
    <article class="proj" id="proj-${esc(pr.id)}">
      <img src="${esc(safeUrl(pr.imagem))}" alt="Capa do projeto ${esc(pr.nome)}" loading="lazy">
      <div class="proj-body">
        <h3>${esc(pr.nome)}</h3>
        <p class="proj-sub">${esc(pr.subtitulo)}</p>
        <p>${esc(pr.descricao)}</p>
        ${pr.status ? `<p class="proj-row"><b>Status:</b> <span class="pill">${esc(pr.status)}</span></p>` : ''}
        ${pr.tecnologias && pr.tecnologias.length ? `<div class="chips">${pr.tecnologias.map(t => `<span class="chip static">${esc(t)}</span>`).join('')}</div>` : ''}
        ${httpsUrl(pr.repositorio) ? `<a class="btn btn-outline btn-sm" href="${esc(httpsUrl(pr.repositorio))}" target="_blank" rel="noopener noreferrer">${icon('github', 16)} Repositório</a>` : ''}
      </div>
    </article>`).join('');
  return sec('projetos', 'Projetos', `<div class="proj-grid">${cards}</div>`);
}
function skillsSection() {
  const cats = D.competencias.categorias.map(c => `
    <div class="skill-cat"><h3>${esc(c.titulo)}</h3>
    <div class="skill-grid">${c.itens.map(i => `<div class="skill"><b>${esc(i.nome)}</b>${i.nivel ? `<span>${esc(i.nivel)}</span>` : ''}</div>`).join('')}</div></div>`).join('');
  const int = D.competencias.interesses;
  return sec('competencias', 'Competências', `${cats}
    <div class="skill-cat interests"><h3>${esc(int.titulo)}</h3>
      <div class="chips">${int.itens.map(i => `<span class="chip static">${esc(i)}</span>`).join('')}</div>
      <p class="muted note">${esc(int.nota)}</p></div>`);
}
function recsSection() {
  const r = D.perfil.recomendacoes || [];
  const body = r.length
    ? r.map(x => `<div class="rec"><b>${esc(x.autor)}</b><p class="muted">${esc(x.cargo || '')}${x.data ? ' · ' + esc(x.data) : ''}</p><p>${esc(x.texto)}</p></div>`).join('')
    : `<div class="empty">${icon('chat', 28)}<p>Nenhuma recomendação publicada ainda.</p></div>`;
  return sec('recomendacoes', 'Recomendações', body);
}
function resumesSection() {
  return sec('curriculos', 'Currículos para download', `<div class="cv-grid">${D.perfil.curriculos.map(cv => `
    <div class="cv-card">
      <span class="cv-ic">${icon('file', 26)}<small>PDF</small></span>
      <h3>${esc(cv.titulo)}</h3><p class="muted">${esc(cv.subtitulo)}</p><p>${esc(cv.descricao)}</p>
      <div class="cv-actions">${cvLinks(cv, false)}</div>
    </div>`).join('')}</div>`);
}
function contactRows() {
  const c = D.perfil.contato;
  const row = (ic, label, val, href, copy) => `<div class="c-row">${icon(ic, 22)}<div><b>${label}</b>${href ? `<a href="${esc(href)}" ${href.startsWith('https') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${esc(val)}</a>` : `<span>${esc(val)}</span>`}</div>${copy ? `<button class="icon-btn" data-action="copy" data-copy="${esc(copy)}" aria-label="Copiar ${label}">${icon('copy', 18)}</button>` : ''}</div>`;
  return [
    c.telefone ? row('phone', 'Telefone', c.telefone, 'tel:' + c.telefoneLink, c.telefone) : '',
    c.email ? row('mail', 'E-mail', c.email, 'mailto:' + c.email, c.email) : '',
    httpsUrl(c.github) ? row('github', 'GitHub', httpsUrl(c.github).replace(/^https:\/\//, ''), httpsUrl(c.github), httpsUrl(c.github)) : '',
    row('pin', 'Localização', c.localizacao, '', '')
  ].join('');
}
function contactSection() {
  return sec('contato', 'Contato profissional', `<div class="c-list">${contactRows()}</div><div class="c-cta">${contactBtn()}</div>`);
}
function profileSide() {
  const p = D.perfil;
  return `
  <section class="card side-card"><h3>Idiomas</h3>${p.idiomas.map(i => `<p class="lang"><b>${esc(i.nome)}</b><span class="muted">${esc(i.nivel)}</span></p>`).join('')}</section>
  <section class="card side-card"><h3>Currículos</h3>${p.curriculos.map(cv => `
    <div class="side-cv"><b>${esc(cv.titulo)}</b><div class="menu-actions">${cvLinks(cv)}</div></div>`).join('')}</section>
  <section class="card side-card about-site"><h3>Sobre o Cauã Network</h3>
    <p class="side-text">Projeto pessoal que adota padrões de interface de redes profissionais para apresentar meu histórico. Não é afiliado ao LinkedIn nem a qualquer outra plataforma.</p></section>`;
}
function viewProfile() {
  return `<div class="layout prof">
    <div class="col-main">
      ${profileHeader()}
      ${sec('sobre', 'Sobre', `<div class="about">${paragraphs(D.perfil.sobre)}</div>`)}
      ${activitySection()}
      ${experienceSection()}
      ${educationSection()}
      ${certSection()}
      ${projectsSection()}
      ${skillsSection()}
      ${recsSection()}
      ${resumesSection()}
      ${contactSection()}
    </div>
    <aside class="col-right">${profileSide()}</aside>
  </div>`;
}

/* ---- Minha rede ---- */
function viewNetwork() {
  const orgs = [];
  D.experiencia.forEach(e => orgs.push({ nome: e.empresa, sigla: e.sigla, rel: 'Experiência profissional', href: '#/perfil/experiencia' }));
  D.formacao.formacao.forEach(f => orgs.push({ nome: f.instituicao, sigla: f.sigla, rel: 'Formação acadêmica', href: '#/perfil/formacao' }));
  [...new Set(D.formacao.certificacoes.map(c => c.emissor).filter(Boolean))].forEach(n => orgs.push({ nome: n, sigla: n[0], rel: 'Cursos e certificações', href: '#/perfil/certificacoes' }));
  const c = D.perfil.contato;
  return `<div class="layout prof">
    <div class="col-main">
      ${demoBanner('Este site não tem contas nem conexões. Esta página reúne as formas reais de falar comigo e as organizações do meu histórico.')}
      <section class="card sec"><div class="sec-head"><h2>Fale comigo</h2></div>
        <div class="c-list">${contactRows()}</div>
        <div class="c-cta">${contactBtn()} ${resumeMenuBtn()}</div></section>
      <section class="card sec"><div class="sec-head"><h2>Organizações do meu perfil</h2></div>
        <div class="org-grid">${orgs.map(o => `<a class="org" href="${o.href}">${logoBox(o.sigla, 'lg')}<b>${esc(o.nome)}</b><span class="muted">${esc(o.rel)}</span></a>`).join('')}</div></section>
    </div>
    <aside class="col-right">${miniProfile()}</aside>
  </div>`;
}

/* ---- Vagas ---- */
function viewJobs() {
  const p = D.perfil;
  const disp = p.disponibilidade && p.disponibilidade.ativo ? esc(p.disponibilidade.texto) : 'Atuando como Líder de TI; abra uma conversa para falar sobre oportunidades.';
  return `<div class="layout prof">
    <div class="col-main">
      ${demoBanner('Não há mural de vagas. Aqui estão os perfis de função para os quais mantenho um currículo específico.')}
      ${p.curriculos.map(cv => `
      <section class="card sec job"><div class="job-top">${logoBox('', 'lg icon-box').replace('></span>', `>${icon('briefcase', 22)}</span>`)}<div><h2>${esc(cv.titulo)}</h2><p class="muted">${esc(cv.subtitulo)}</p></div></div>
        <p>${esc(cv.descricao)}</p>
        <p class="muted">${icon('pin', 14)} ${esc(p.localizacao)}</p>
        <div class="cv-actions">${cvLinks(cv, false)}</div></section>`).join('')}
      <section class="card sec"><div class="sec-head"><h2>Disponibilidade</h2></div><p>${disp}</p><div class="c-cta">${contactBtn()}</div></section>
    </div>
    <aside class="col-right">${miniProfile()}</aside>
  </div>`;
}

/* ================= Navegação, painéis e modais ================= */
function navHtml() {
  const p = D.perfil;
  const item = (key, ic, label, href) => `<li class="nav-item" data-nav="${key}">${href
    ? `<a href="${href}" class="nav-link">${icon(ic, 24)}<span>${label}</span></a>`
    : `<button class="nav-link" data-action="${key}-panel" aria-haspopup="true" aria-expanded="false">${icon(ic, 24)}<span>${label}</span></button>`}</li>`;
  return `<div class="nav-inner">
    <a class="logo" href="#/" aria-label="Cauã Network, início"><img src="assets/img/logo.svg" width="34" height="34" alt=""></a>
    <div class="search" role="search">
      ${icon('search', 16)}
      <input id="search" type="search" placeholder="Pesquisar" autocomplete="off" aria-label="Pesquisar no perfil">
      <div id="search-results" class="search-results" hidden></div>
    </div>
    <ul class="nav-links">
      ${item('home', 'home', 'Início', '#/')}
      ${item('rede', 'users', 'Minha rede', '#/rede')}
      ${item('vagas', 'briefcase', 'Vagas', '#/vagas')}
      ${item('msg', 'message', 'Mensagens', '')}
      ${item('notif', 'bell', 'Notificações', '')}
    </ul>
    <div class="nav-item nav-me" data-nav="eu">
      <button class="nav-link" data-action="me-menu" aria-haspopup="true" aria-expanded="false">
        <img class="avatar" src="${esc(safeUrl(p.foto))}" width="24" height="24" alt=""><span>Eu ${icon('chevron', 12)}</span>
      </button>
    </div>
  </div>`;
}
function msgPanel() {
  return `<div class="panel"><div class="panel-head">Mensagens</div>
    ${demoBanner('Este site não tem caixa de mensagens.')}
    <div class="empty">${icon('message', 32)}<p>Para falar comigo, use os canais abaixo.</p>
    <div class="empty-actions">${contactBtn('btn btn-primary btn-sm', 'Entrar em contato')}<button class="btn btn-outline btn-sm" data-action="contact">Ver contatos</button></div></div></div>`;
}
function notifPanel() {
  const e = D.experiencia[0].cargos[0], cvs = D.perfil.curriculos, f = D.formacao.formacao.find(x => x.status);
  const items = [
    ['briefcase', `${D.perfil.nome} é ${e.cargo} na ${D.experiencia[0].empresa} desde ${fmtYM(e.inicio)}.`, '#/perfil/experiencia'],
    ...cvs.map(cv => ['file', `Currículo disponível para download: ${cv.titulo}.`, '#/perfil/curriculos']),
    ...D.projetos.map(pr => ['folder', `Projeto no perfil: ${pr.nome} — ${pr.subtitulo}.`, '#/perfil/projetos']),
    ...(f ? [['grad', `Em andamento: ${f.curso} (${f.instituicao}).`, '#/perfil/formacao']] : [])
  ];
  return `<div class="panel"><div class="panel-head">Notificações</div>
    ${demoBanner('Notificações geradas a partir dos dados do perfil.')}
    ${items.map(([i, t, h]) => `<a class="notif" href="${h}">${icon(i, 20)}<span>${esc(t)}</span></a>`).join('')}</div>`;
}
function meMenu() {
  const p = D.perfil;
  return `<div class="panel me-panel">
    <div class="me-top">${photo('', 56)}<div><b>${esc(p.nome)}</b><span>${esc(p.headline)}</span></div></div>
    <a class="btn btn-outline btn-block" href="#/perfil">Ver perfil</a>
    <div class="me-links">
      <a href="#/perfil/curriculos">${icon('file', 18)} Currículos</a>
      <a href="#/perfil/projetos">${icon('folder', 18)} Projetos</a>
      <a href="#/perfil/contato">${icon('phone', 18)} Contato</a>
      <button data-action="compose">${icon('edit', 18)} Cadastrar publicação</button>
    </div></div>`;
}
function openContactModal() {
  openModal('Informações de contato', `<div class="c-list">${contactRows()}</div>
    <div class="c-cta">${contactBtn()}</div>`);
}
function nextPostId() {
  const n = D.feed.map(p => parseInt(String(p.id).replace(/\D/g, ''), 10)).filter(Number.isFinite);
  return 'p' + ((n.length ? Math.max(...n) : 0) + 1);
}
function openComposer() {
  const body = `<div class="composer-modal">
    <div class="cm-who">${photo('', 48)}<div><b>${esc(D.perfil.nome)}</b><span class="muted">Publicação para o feed</span></div></div>
    ${demoBanner('Este site é estático e não salva publicações. Escreva abaixo, copie o trecho gerado e cole em data/feed.json.')}
    <label for="cm-text">Texto</label>
    <textarea id="cm-text" rows="5" placeholder="Sobre o que você quer falar?"></textarea>
    <div class="cm-row"><div><label for="cm-tema">Tema</label><input id="cm-tema" type="text" placeholder="Ex.: Cibersegurança"></div>
    <div><label for="cm-img">Imagem (caminho opcional)</label><input id="cm-img" type="text" placeholder="assets/img/minha-imagem.jpg"></div></div>
    <label>Trecho para data/feed.json</label>
    <pre id="cm-out" class="code" tabindex="0"></pre></div>`;
  const m = openModal('Criar publicação', body, { wide: true, footer: `<button class="btn btn-primary" id="cm-copy">Copiar trecho</button>` });
  const upd = () => {
    const iso = new Date().toISOString().slice(0, 10);
    const obj = { id: nextPostId(), demo: false, data: iso, tema: m.querySelector('#cm-tema').value || 'Atualização profissional', texto: m.querySelector('#cm-text').value, imagem: m.querySelector('#cm-img').value, comentarios: [] };
    m.querySelector('#cm-out').textContent = JSON.stringify(obj, null, 2) + ',';
  };
  m.querySelectorAll('textarea,input').forEach(i => i.addEventListener('input', upd));
  m.querySelector('#cm-copy').addEventListener('click', () => copyText(m.querySelector('#cm-out').textContent, 'Trecho copiado. Cole no início da lista em data/feed.json.'));
  upd();
}

/* ================= Rodapé ================= */
function footerHtml() {
  return `<div class="footer-inner">
    <div class="footer-brand"><img src="assets/img/logo.svg" width="22" height="22" alt=""><b>Cauã Network</b> <span>© ${new Date().getFullYear()}</span></div>
    <p>Projeto pessoal de ${esc(D.perfil.nome)}, inspirado em padrões de interface de redes profissionais. Não é afiliado ao LinkedIn nem a qualquer outra plataforma.</p>
    <nav><a href="#/perfil">Perfil</a><a href="#/perfil/projetos">Projetos</a><a href="#/perfil/curriculos">Currículos</a><a href="#/perfil/contato">Contato</a></nav>
  </div>`;
}

/* ================= Pesquisa ================= */
function buildSearchIndex() {
  const ix = [];
  D.competencias.categorias.forEach(c => c.itens.forEach(i => ix.push({ t: 'Competência', n: i.nome, s: c.titulo, h: '#/perfil/competencias' })));
  D.competencias.interesses.itens.forEach(i => ix.push({ t: 'Interesse', n: i, s: 'Área de interesse', h: '#/perfil/competencias' }));
  D.formacao.certificacoes.forEach(c => ix.push({ t: 'Certificação', n: c.titulo, s: [c.emissor, c.status === 'concluido' ? 'Concluído' : 'Em andamento'].filter(Boolean).join(' · '), h: '#/perfil/certificacoes' }));
  D.formacao.formacao.forEach(f => ix.push({ t: 'Formação', n: f.curso, s: f.instituicao, h: '#/perfil/formacao' }));
  D.experiencia.forEach(e => e.cargos.forEach(c => ix.push({ t: 'Experiência', n: c.cargo, s: e.empresa, h: '#/perfil/experiencia' })));
  D.projetos.forEach(p => ix.push({ t: 'Projeto', n: p.nome, s: p.subtitulo, h: '#/perfil/projetos' }));
  D.perfil.curriculos.forEach(c => ix.push({ t: 'Currículo', n: c.titulo, s: 'PDF', h: '#/perfil/curriculos' }));
  D.feed.forEach(p => ix.push({ t: 'Publicação', n: p.texto.slice(0, 70) + '…', s: p.tema, h: '#/feed/' + p.id, extra: p.texto }));
  return ix;
}
