# Cauã Network

Perfil profissional público de Cauã Philip Silva, em formato de rede profissional.
Site 100% estático (HTML, CSS e JavaScript), sem backend, banco de dados ou autenticação.
Compatível com GitHub Pages. Projeto pessoal, não afiliado ao LinkedIn.

## Publicar no GitHub Pages

1. Crie um repositório e envie **o conteúdo desta pasta** para a raiz dele (o `index.html` precisa ficar na raiz).
2. No GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, escolha a branch `main` e a pasta `/ (root)`.
3. Aguarde alguns minutos. O endereço será `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Todos os caminhos são relativos, então funciona tanto em `usuario.github.io` quanto em `usuario.github.io/repositorio/`.

## Testar no seu computador

O navegador bloqueia a leitura dos arquivos JSON ao abrir o `index.html` com duplo clique. Rode um servidor local na pasta:

```
python -m http.server 8000
```

e abra `http://localhost:8000`.

## Como atualizar o conteúdo

Todo o conteúdo fica em `data/` (JSON). Nenhum código precisa ser alterado.

| Arquivo | O que controla |
| --- | --- |
| `data/perfil.json` | Nome, headline, localização, foto, capa, **sobre**, **contato**, idiomas, currículos, recomendações, indicador de disponibilidade |
| `data/experiencia.json` | Empresas e cargos |
| `data/formacao.json` | Formação acadêmica e certificações (`concluido` / `andamento`) |
| `data/competencias.json` | Competências por categoria e áreas de interesse |
| `data/projetos.json` | Projetos (nome, descrição, tecnologias, imagem, repositório, status) |
| `data/feed.json` | Publicações do feed |

### Pendências que dependem de você

- **E-mail e GitHub:** preencha `contato.email` e `contato.github` em `data/perfil.json`. Campos vazios não aparecem no site. Com e-mail preenchido, o botão "Entrar em contato" passa a abrir o `mailto:`; sem e-mail, usa o telefone.
- **Projetos:** preencha `tecnologias`, `repositorio` e `status` em `data/projetos.json` quando quiser exibi-los. As imagens atuais são capas ilustrativas, não capturas de tela. Para usar capturas reais, coloque o arquivo em `assets/img/` e aponte o campo `imagem`.
- **Disponibilidade:** em `data/perfil.json`, `disponibilidade.ativo: true` exibe o selo "Aberto a oportunidades".
- **Recomendações:** adicione itens reais em `recomendacoes` (formato descrito em `_recomendacoes_formato`). Enquanto estiver vazio, o site mostra "Nenhuma recomendação publicada ainda".

### Publicações

As publicações atuais em `data/feed.json` estão marcadas com `"demo": true` e exibem o selo "Exemplo demonstrativo". Para publicar algo real:

1. Clique em **Começar publicação** no site (ou em "Cadastrar publicação" no menu "Eu").
2. Escreva o texto, copie o trecho gerado e cole no início da lista em `data/feed.json`.
3. Faça commit. Posts com `"demo": false` não exibem selo.

Apague os exemplos quando tiver publicações reais.

### Currículos

Os PDFs ficam em `assets/docs/`. Para atualizar, substitua os arquivos mantendo os mesmos nomes (ou ajuste os caminhos em `data/perfil.json`).

## Estrutura

```
index.html
css/style.css
js/        icons.js · util.js · views.js · main.js
data/      *.json
assets/    img/ (foto, capa, logo, ilustrações) · docs/ (PDFs)
.nojekyll
```
