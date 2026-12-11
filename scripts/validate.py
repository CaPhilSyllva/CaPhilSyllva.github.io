#!/usr/bin/env python3
"""Valida o site antes da publicação: JSON válido, arquivos referenciados existem
(com a mesma caixa de letras, como no GitHub Pages) e nenhum caminho absoluto/local."""
import json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
errors = []

def exists_exact(rel):
    """Confere o arquivo respeitando maiúsculas/minúsculas, como o GitHub Pages (Linux)."""
    p = root
    for part in pathlib.PurePosixPath(rel).parts:
        if not p.is_dir() or part not in {c.name for c in p.iterdir()}:
            return False
        p = p / part
    return True

def check_path(value, origin):
    v = value.split('#')[0].split('?')[0]
    if not v or re.match(r'^(https?:|mailto:|tel:|data:)', v):
        return
    if v.startswith('/') or v.startswith('file:') or 'localhost' in v:
        errors.append(f'{origin}: caminho absoluto/local não permitido: {value}')
    elif not exists_exact(v):
        errors.append(f'{origin}: arquivo não encontrado: {value}')

def walk(o, origin, key=''):
    if isinstance(o, dict):
        for k, v in o.items():
            walk(v, origin, k)
    elif isinstance(o, list):
        for v in o:
            walk(v, origin, key)
    elif isinstance(o, str) and key in ('foto', 'capa', 'imagem', 'arquivo') and o:
        check_path(o, origin)

for f in sorted((root / 'data').glob('*.json')):
    try:
        walk(json.loads(f.read_text(encoding='utf-8')), f'data/{f.name}')
    except Exception as e:
        errors.append(f'data/{f.name}: JSON inválido ({e})')

for name in ('index.html', '404.html'):
    html = (root / name).read_text(encoding='utf-8')
    for m in re.finditer(r'(?:src|href)="([^"#][^"]*)"', html):
        check_path(m.group(1), name)

# ---------- Regras de segurança ----------
CSP_BAD = ("unsafe-inline", "unsafe-eval", "http:", "*")
for name in ('index.html', '404.html'):
    html = (root / name).read_text(encoding='utf-8')
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', html)
    if not m:
        errors.append(f'{name}: falta a meta Content-Security-Policy'); continue
    csp = m.group(1)
    for bad in CSP_BAD:
        if re.search(r"(^|[ ;'])" + re.escape(bad) + r"($|[ ;'])", csp) and bad in csp.replace("'unsafe", "unsafe"):
            errors.append(f'{name}: CSP contém "{bad}"')
    if "default-src 'none'" not in csp:
        errors.append(f"{name}: CSP deve começar de default-src 'none'")
    if 'name="referrer"' not in html:
        errors.append(f'{name}: falta meta referrer')
    if re.search(r'\son[a-z]+\s*=', html, re.I): errors.append(f'{name}: atributo de evento inline (onclick etc.)')
    if re.search(r'(?:src|href)="(?:https?:)?//', html, re.I): errors.append(f'{name}: recurso externo não permitido')
    if re.search(r'javascript:', html, re.I): errors.append(f'{name}: URL javascript:')
    if name == 'index.html':
        if re.search(r'<script(?![^>]*\ssrc=)[^>]*>', html): errors.append('index.html: <script> inline')
        if '<style' in html or 'style="' in html: errors.append('index.html: estilo inline')
    else:  # 404.html: inline permitido somente com hash na CSP
        import hashlib, base64
        for tag in ('style', 'script'):
            for body in re.findall(r'<%s>(.*?)</%s>' % (tag, tag), html, re.S):
                h = "'sha256-" + base64.b64encode(hashlib.sha256(body.encode()).digest()).decode() + "'"
                if h not in csp: errors.append(f'404.html: hash da CSP não confere para <{tag}>')

BANNED_JS = [r'\beval\s*\(', r'new\s+Function\b', r'document\.write', r'style="', r"setAttribute\(\s*['\"]style", r'http://(?!localhost)', r'localStorage', r'sessionStorage', r'\.outerHTML\s*=']
for f in (root / 'js').glob('*.js'):
    txt = f.read_text(encoding='utf-8')
    for pat in BANNED_JS:
        if re.search(pat, txt): errors.append(f'js/{f.name}: padrão proibido /{pat}/')
for f in (root / 'css').glob('*.css'):
    if re.search(r'@import|url\(\s*[\'"]?(https?:)?//', f.read_text(encoding='utf-8')): errors.append(f'css/{f.name}: recurso externo')

def scan_data(o, origin, key=''):
    if isinstance(o, dict):
        for k, v in o.items(): scan_data(v, origin, k)
    elif isinstance(o, list):
        for v in o: scan_data(v, origin, key)
    elif isinstance(o, str):
        if re.search(r'<\s*/?\s*(script|iframe|object|embed|svg|style|link|meta)\b|javascript:|\bon[a-z]+\s*=|data:text', o, re.I):
            errors.append(f'{origin}: conteúdo suspeito em "{key}"')
        if key in ('github', 'repositorio') and o and not o.startswith('https://'):
            errors.append(f'{origin}: "{key}" deve começar com https://')
        if key == 'email' and o and not re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+', o):
            errors.append(f'{origin}: e-mail inválido')
for f in sorted((root / 'data').glob('*.json')):
    scan_data(json.loads(f.read_text(encoding='utf-8')), f'data/{f.name}')

for f in list((root / 'js').glob('*.js')) + list((root / 'css').glob('*.css')):
    txt = f.read_text(encoding='utf-8')
    for m in re.finditer(r'''(?:fetch\(|url\(|src=|href=)\s*[`'"]?(/[A-Za-z][^`'")\s>]*)''', txt):
        errors.append(f'{f.relative_to(root)}: caminho absoluto: {m.group(1)}')

if errors:
    print('\n'.join('ERRO ' + e for e in errors)); sys.exit(1)
print('OK: JSON válido, arquivos referenciados existem e todos os caminhos são relativos.')
