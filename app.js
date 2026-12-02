const catalogs = {
  blog: "data/blog.json",
  projetos: "data/projetos.json"
};

function isCatalogItem(item, type) {
  const isValidItem = item !== null
    && typeof item === "object"
    && typeof item.id === "string"
    && /^[a-z0-9-]+$/.test(item.id)
    && typeof item.title === "string"
    && typeof item.description === "string"
    && typeof item.category === "string"
    && typeof item.date === "string";

  if (!isValidItem) return false;
  const hasImage = item.image === undefined && item.imageAlt === undefined
    || typeof item.image === "string"
      && /^arquivos\/[a-zA-Z0-9._-]+$/.test(item.image)
      && typeof item.imageAlt === "string";
  const hasValidDetails = item.details === undefined
    || Array.isArray(item.details)
      && item.details.every((detail) => detail
        && typeof detail.label === "string"
        && typeof detail.value === "string");

  if (type === "projetos") {
    return hasImage
      && hasValidDetails
      && typeof item.url === "string"
      && Array.isArray(item.technologies)
      && item.technologies.every((technology) => typeof technology === "string")
      && (item.demoUrl === undefined || typeof item.demoUrl === "string");
  }
  return type === "blog"
    && hasImage
    && hasValidDetails
    && (item.file === undefined || item.url === undefined)
    && (typeof item.file === "string" && /^arquivos\/[a-zA-Z0-9._-]+$/.test(item.file)
      || typeof item.url === "string")
    && (item.evaluationUrl === undefined || typeof item.evaluationUrl === "string");
}

function catalogItemUrl(item) {
  return item.file || safeExternalUrl(item.url);
}

function safeExternalUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
    throw new Error("O endereço externo não passou na validação.");
  }
  return url.href;
}

async function loadCatalog(type) {
  const response = await fetch(catalogs[type]);
  if (!response.ok) {
    throw new Error(`Não foi possível carregar o catálogo (${response.status}).`);
  }

  const items = await response.json();
  if (!Array.isArray(items) || !items.every((item) => isCatalogItem(item, type))) {
    throw new Error(`O catálogo de ${type} contém dados inválidos.`);
  }

  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(`O catálogo de ${type} contém identificadores duplicados.`);
  }

  for (const item of items) {
    if (item.file) catalogItemUrl(item);
    else safeExternalUrl(item.url);
    if (item.evaluationUrl) safeExternalUrl(item.evaluationUrl);
    if (item.demoUrl) safeExternalUrl(item.demoUrl);
  }
  return items;
}

function setMessage(element, message, isError = false) {
  element.textContent = message;
  element.hidden = !message;
  element.classList.toggle("is-error", isError);
}

function createTechnologyList(technologies, className = "technology-list") {
  const list = document.createElement("ul");
  list.className = className;

  for (const technology of technologies) {
    const item = document.createElement("li");
    item.textContent = technology;
    list.append(item);
  }
  return list;
}

function createCatalogCard(item, type) {
  const card = document.createElement("article");
  card.className = "project-card";

  if (item.image) {
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.imageAlt;
    image.loading = "lazy";
    image.decoding = "async";
    image.width = 640;
    image.height = 360;
    card.append(image);
  }

  const content = document.createElement("div");
  content.className = "project-card-content";

  const category = document.createElement("p");
  category.className = "project-category";
  category.textContent = item.category;

  const title = document.createElement("h3");
  title.textContent = item.title;

  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = item.description;

  const date = document.createElement("p");
  date.className = "project-date";
  date.textContent = item.date;

  content.append(category, title, description);
  if (item.date) content.append(date);
  if (type === "projetos") {
    content.append(createTechnologyList(item.technologies));
  }

  const actions = document.createElement("div");
  actions.className = "project-actions";

  const detailLink = document.createElement("a");
  detailLink.href = `publicacao.html?tipo=${type}&id=${encodeURIComponent(item.id)}`;
  detailLink.textContent = type === "blog" ? "Ver publicação" : "Detalhes do projeto";
  actions.append(detailLink);

  const externalLink = document.createElement("a");
  externalLink.href = type === "blog" ? catalogItemUrl(item) : safeExternalUrl(item.url);
  if (!item.file || type === "projetos") {
    externalLink.target = "_blank";
    externalLink.rel = "noopener noreferrer";
  }
  externalLink.textContent = type === "blog"
    ? item.file ? "Ler e baixar o e-book (PDF)" : "Ler / acessar material"
    : "Ver código-fonte";
  if (type === "blog" && item.file) externalLink.className = "button-primary";
  if (type === "blog" && item.file) actions.prepend(externalLink);
  else actions.append(externalLink);

  if (type === "blog" && item.evaluationUrl) {
    const evaluationLink = document.createElement("a");
    evaluationLink.className = "evaluation-button";
    evaluationLink.href = safeExternalUrl(item.evaluationUrl);
    evaluationLink.target = "_blank";
    evaluationLink.rel = "noopener noreferrer";
    evaluationLink.textContent = "Avaliar o e-book";
    actions.append(evaluationLink);
  }

  if (type === "projetos" && item.demoUrl) {
    const demoLink = document.createElement("a");
    demoLink.href = safeExternalUrl(item.demoUrl);
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.textContent = "Ver demonstração";
    actions.append(demoLink);
  }

  content.append(actions);
  card.append(content);
  return card;
}

function setupCatalog(items, type) {
  const grid = document.querySelector("#content-grid");
  const search = document.querySelector("#content-search");
  const categoryFilter = document.querySelector("#category-filter");
  const count = document.querySelector("#results-count");
  const message = document.querySelector("#load-message");
  const emptyCatalogMessage = type === "blog"
    ? "Ainda não há publicações no Blog."
    : "Ainda não há projetos cadastrados.";

  const categories = [...new Set(items.map((item) => item.category))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase("pt-BR");
    const selectedCategory = categoryFilter.value;
    const filtered = items.filter((item) => {
      const technologies = item.technologies ? item.technologies.join(" ") : "";
      const searchableText = `${item.title} ${item.description} ${item.category} ${technologies}`
        .toLocaleLowerCase("pt-BR");
      return searchableText.includes(query)
        && (!selectedCategory || item.category === selectedCategory);
    });

    grid.replaceChildren(...filtered.map((item) => createCatalogCard(item, type)));
    grid.classList.toggle("is-single-item", filtered.length === 1);
    count.textContent = `${filtered.length} ${filtered.length === 1 ? "item encontrado" : "itens encontrados"}`;
    if (items.length === 0) {
      setMessage(message, emptyCatalogMessage);
    } else {
      setMessage(message, filtered.length ? "" : "Nenhum item corresponde à busca e aos filtros selecionados.");
    }
  }

  search.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  render();
}

function setupDetail(items, type) {
  const container = document.querySelector("#publication-detail");
  const itemId = new URLSearchParams(window.location.search).get("id");
  const item = items.find((entry) => entry.id === itemId);
  const backLink = document.querySelector("#back-link");

  backLink.href = `${type}.html`;
  backLink.textContent = type === "blog" ? "← Voltar ao Blog" : "← Voltar aos Projetos";

  if (!item) {
    setMessage(container.querySelector("#load-message"), "Este conteúdo não foi encontrado.", true);
    return;
  }

  const content = [];
  if (item.image) {
    const image = document.createElement("img");
    image.className = "detail-image";
    image.src = item.image;
    image.alt = item.imageAlt;
    image.width = 960;
    image.height = 540;
    image.fetchPriority = "high";
    content.push(image);
  }

  const category = document.createElement("p");
  category.className = "project-category";
  category.textContent = item.category;

  const title = document.createElement("h1");
  title.textContent = item.title;

  const date = document.createElement("p");
  date.className = "project-date";
  date.textContent = item.date;

  const description = document.createElement("p");
  description.className = "detail-description";
  description.textContent = item.description;

  content.push(category, title);
  if (item.date) content.push(date);
  content.push(description);
  if (item.details) {
    const details = document.createElement("dl");
    details.className = "publication-details";
    for (const entry of item.details) {
      const group = document.createElement("div");
      const label = document.createElement("dt");
      label.textContent = entry.label;
      const value = document.createElement("dd");
      value.textContent = entry.value;
      group.append(label, value);
      details.append(group);
    }
    content.push(details);
  }

  if (type === "projetos") {
    content.push(createTechnologyList(item.technologies, "detail-technologies"));
  }

  const actions = document.createElement("div");
  actions.className = "project-actions";
  const externalLink = document.createElement("a");
  externalLink.className = "button-primary";
  externalLink.href = type === "blog" ? catalogItemUrl(item) : safeExternalUrl(item.url);
  if (!item.file || type === "projetos") {
    externalLink.target = "_blank";
    externalLink.rel = "noopener noreferrer";
  }
  externalLink.textContent = type === "blog"
    ? item.file ? "Ler e baixar o e-book (PDF)" : "Acessar conteúdo completo"
    : "Ver código-fonte";
  actions.append(externalLink);

  if (type === "projetos" && item.demoUrl) {
    const demoLink = document.createElement("a");
    demoLink.href = safeExternalUrl(item.demoUrl);
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.textContent = "Ver demonstração";
    actions.append(demoLink);
  }

  content.push(actions);
  if (type === "blog" && item.evaluationUrl) {
    const evaluation = document.createElement("aside");
    evaluation.className = "evaluation-panel";
    evaluation.setAttribute("aria-labelledby", "evaluation-title");

    const heading = document.createElement("div");
    heading.className = "evaluation-heading";
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", "evaluation-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    const iconPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    iconPath.setAttribute("d", "M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z");
    iconPath.setAttribute("stroke", "currentColor");
    iconPath.setAttribute("stroke-width", "1.7");
    iconPath.setAttribute("stroke-linejoin", "round");
    const iconLines = document.createElementNS("http://www.w3.org/2000/svg", "path");
    iconLines.setAttribute("d", "M14 3.75v4h4M8.5 12h7M8.5 15.5h7");
    iconLines.setAttribute("stroke", "currentColor");
    iconLines.setAttribute("stroke-width", "1.7");
    iconLines.setAttribute("stroke-linecap", "round");
    icon.append(iconPath, iconLines);

    const evaluationTitle = document.createElement("h2");
    evaluationTitle.id = "evaluation-title";
    evaluationTitle.textContent = "Sua opinião é importante!";
    heading.append(icon, evaluationTitle);

    const evaluationDescription = document.createElement("p");
    evaluationDescription.textContent = "Você leu o e-book Navegando com Segurança? Sua opinião é muito importante! Responda a uma breve avaliação e ajude a melhorar iniciativas de educação digital e prevenção de golpes na comunidade.";

    const evaluationLink = document.createElement("a");
    evaluationLink.className = "evaluation-button";
    evaluationLink.href = safeExternalUrl(item.evaluationUrl);
    evaluationLink.target = "_blank";
    evaluationLink.rel = "noopener noreferrer";
    evaluationLink.textContent = "Avaliar o e-book ↗";

    const evaluationNote = document.createElement("p");
    evaluationNote.className = "evaluation-note";
    evaluationNote.textContent = "A participação é voluntária. Sua resposta ajuda a avaliar a clareza, a compreensão e a utilidade do material educativo.";

    evaluation.append(heading, evaluationDescription, evaluationLink, evaluationNote);
    content.push(evaluation);
  }

  container.replaceChildren(...content);
  document.title = `${item.title} | ${type === "blog" ? "Blog" : "Projetos"} | Katyanne Nunes`;
}

async function initialize() {
  const type = document.body.dataset.page;
  if (type !== "blog" && type !== "projetos" && type !== "detail") return;

  const message = document.querySelector("#load-message");
  try {
    const requestedType = type === "detail"
      ? new URLSearchParams(window.location.search).get("tipo")
      : type;
    if (requestedType !== "blog" && requestedType !== "projetos") {
      throw new Error("O tipo de conteúdo solicitado não é válido.");
    }

    const items = await loadCatalog(requestedType);
    if (type === "detail") {
      setupDetail(items, requestedType);
    } else {
      setupCatalog(items, requestedType);
    }
  } catch (error) {
    console.error("Erro ao carregar o conteúdo:", error);
    if (message) {
      setMessage(message, "Não foi possível carregar o conteúdo. Tente novamente mais tarde.", true);
    }
  }
}

initialize();
