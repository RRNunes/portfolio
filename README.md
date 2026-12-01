# Portfólio

Site pessoal de Katyanne Nunes, publicado em https://rrnunes.github.io/portfolio/.

## Atualizar conteúdos

O Blog e Projetos são áreas separadas, cada uma com seu catálogo e filtros:

- Adicione e edite publicações em `data/blog.json`.
- Adicione e edite projetos em `data/projetos.json`.

Cada item usa `id` (único, letras minúsculas, números e hífens), `title`, `description`, `category`, `date`, `image`, `imageAlt` e `url` HTTPS. `url` aponta para a leitura/acesso do material no Blog e para o código-fonte em Projetos. Projetos também usam `technologies` (lista de tecnologias) e podem ter `demoUrl` HTTPS.

Datas não informadas podem ficar vazias. As páginas individuais são geradas pelo mesmo modelo reutilizável e os catálogos são arquivos JSON estáticos.

O site usa somente HTML, CSS e JavaScript nativos e pode ser publicado diretamente no GitHub Pages, sem build ou instalação de dependências.
