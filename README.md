# Portfólio

Site pessoal de Katyanne Nunes, publicado em https://rrnunes.github.io/portfolio/.

## Atualizar conteúdos

O Blog e Projetos são áreas separadas, cada uma com seu catálogo e filtros:

- Adicione e edite publicações em `data/blog.json`.
- Adicione e edite projetos em `data/projetos.json`.

Cada publicação deve ser adicionada como um novo objeto em `data/blog.json`; o Blog gera seu card automaticamente. Os campos obrigatórios são `id` (único, letras minúsculas, números e hífens), `title`, `description`, `category` e `date`. Informe `url` HTTPS ou `file` com um caminho relativo dentro de `arquivos/` para o material. `image` e `imageAlt` são opcionais, mas devem ser informados juntos. Use `details` para exibir informações adicionais na página da publicação e `evaluationUrl` para incluir um botão de avaliação em nova aba.

Projetos em `data/projetos.json` usam os mesmos campos básicos, além de `image`, `imageAlt`, `url` HTTPS e `technologies` (lista de tecnologias); podem ter `demoUrl` HTTPS.

Datas não informadas podem ficar vazias. As páginas individuais são geradas pelo mesmo modelo reutilizável e os catálogos são arquivos JSON estáticos.

O site usa somente HTML, CSS e JavaScript nativos e pode ser publicado diretamente no GitHub Pages, sem build ou instalação de dependências.
