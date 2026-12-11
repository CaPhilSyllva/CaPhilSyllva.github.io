/* Anti-clickjacking: o GitHub Pages não permite cabeçalhos HTTP (X-Frame-Options / frame-ancestors),
   então a página se recusa a rodar dentro de um <iframe> de outro site. */
(function () {
  try {
    if (window.top !== window.self) {
      document.documentElement.style.display = 'none';
      window.top.location = window.self.location;
    }
  } catch (e) {
    // Acesso ao topo bloqueado (origem diferente): esconde o conteúdo e não renderiza o perfil.
    document.documentElement.style.display = 'none';
    window.stop && window.stop();
  }
})();
