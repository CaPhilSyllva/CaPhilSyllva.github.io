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

for f in list((root / 'js').glob('*.js')) + list((root / 'css').glob('*.css')):
    txt = f.read_text(encoding='utf-8')
    for m in re.finditer(r'''(?:fetch\(|url\(|src=|href=)\s*[`'"]?(/[A-Za-z][^`'")\s>]*)''', txt):
        errors.append(f'{f.relative_to(root)}: caminho absoluto: {m.group(1)}')

if errors:
    print('\n'.join('ERRO ' + e for e in errors)); sys.exit(1)
print('OK: JSON válido, arquivos referenciados existem e todos os caminhos são relativos.')
