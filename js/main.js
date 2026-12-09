"use strict";

const icons = {
  document: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 13h8m-8 4h6",
  whatsapp: "M20.4 11.7a8.45 8.45 0 0 1-12.5 7.4L4 20.2l1.1-3.8a8.45 8.45 0 1 1 15.3-4.7ZM9.4 8.2c-.4-.8-1.1-.7-1.4-.1-.9 1.6.3 3.4 1.2 4.5 1 1.2 3.5 3.1 5.2 2.9.7-.1 1.4-.6 1.5-1.3l-2.1-1.1-.9.9c-1.3-.4-2.8-1.7-3.4-2.9l.7-.9z",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm1.5-5.5h.01",
  link: "M10 13a4 4 0 0 0 5.7.3l3.5-3.5a4 4 0 0 0-5.7-5.7l-2 2M14 11a4 4 0 0 0-5.7-.3L4.8 14.2a4 4 0 0 0 5.7 5.7l2-2",
  arrow: "M7 17 17 7M7 7h10v10",
  chevron: "m9 6 6 6-6 6",
  pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
};

const createIcon = (name, size = 19) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  const attributes = {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.45",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false",
  };

  Object.entries(attributes).forEach(([key, value]) => svg.setAttribute(key, value));
  path.setAttribute("d", Object.hasOwn(icons, name) ? icons[name] : icons.link);
  svg.append(path);
  return svg;
};

const cleanText = (value) => (typeof value === "string" ? value.trim() : "");

const safeUrl = (value) => {
  const address = cleanText(value);
  if (!address || address.startsWith("#")) return null;

  try {
    const url = new URL(address, document.baseURI);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url
      : null;
  } catch {
    return null;
  }
};

const readJson = async (file) => {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const renderProfile = ({ name, namePrefix, description, logo, footer }) => {
  const title = document.querySelector("#brand-name");
  const prefix = cleanText(namePrefix);
  const group = cleanText(name);
  if (group) {
    const splitTitle = prefix && group.startsWith(`${prefix} `);
    title.textContent = splitTitle ? group.slice(prefix.length + 1) : group;

    if (splitTitle) {
      const prefixLabel = document.createElement("span");
      prefixLabel.textContent = prefix;
      title.prepend(prefixLabel, " ");
    }
  }

  if (cleanText(description)) document.querySelector("#brand-description").textContent = description;

  const logoUrl = safeUrl(logo?.src);
  const image = document.querySelector("#brand-logo");
  if (logoUrl && logoUrl.href !== image.src) image.src = logoUrl.href;
  image.alt = cleanText(logo?.alt);

  const footerName = document.querySelector("#footer-name");
  const footerLocation = document.querySelector("#footer-location");
  footerName.textContent = cleanText(footer?.text);
  const location = cleanText(footer?.location);
  if (location) footerLocation.append(createIcon("pin", 15), location);
  footerName.hidden = !footerName.textContent;
  footerLocation.hidden = !location;
  document.querySelector("#footer").hidden =
    footer?.visible !== true || (!footerName.textContent && !location);
};

const createLinkRow = (link) => {
  const url = safeUrl(link.url);
  const externalTab = link.target === "_blank";
  const row = document.createElement(url ? "a" : "span");
  row.className = "link";
  row.classList.toggle("link--featured", Boolean(url && link.featured === true));
  row.classList.toggle("link--pending", !url);
  row.append(document.querySelector("#link-row").content.cloneNode(true));
  row.querySelector(".link-icon").append(createIcon(link.icon));
  row.querySelector(".link-title").textContent = cleanText(link.title);
  row.querySelector(".link-description").textContent = cleanText(link.description);

  const end = row.querySelector(".link-end");
  if (url) {
    const message = cleanText(link.message);
    if (url.hostname === "wa.me" && message) url.searchParams.set("text", message);
    row.href = url.href;
    row.target = externalTab ? "_blank" : "_self";
    if (externalTab) row.rel = "noopener noreferrer";
    end.append(createIcon(externalTab ? "arrow" : "chevron", 17));
  } else {
    end.textContent = "Em breve";
  }

  const item = document.createElement("li");
  item.append(row);
  return item;
};

const renderLinks = (links) => {
  if (!Array.isArray(links)) throw new Error("O arquivo de links deve conter uma lista.");

  const activeLinks = links
    .filter((link) => link?.active === true && cleanText(link.id) && cleanText(link.title))
    .sort((first, second) => getOrder(first) - getOrder(second));

  const groups = new Map();
  const seenIds = new Set();
  activeLinks.forEach((link) => {
    const id = cleanText(link.id);
    if (seenIds.has(id)) return;
    seenIds.add(id);

    const category = cleanText(link.category);
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(createLinkRow(link));
  });

  const container = document.querySelector("#links");
  const sections = document.createDocumentFragment();
  groups.forEach((items, category) => {
    const section = document.createElement("div");
    section.className = "link-group";
    if (category) {
      const heading = document.createElement("h2");
      heading.textContent = category;
      section.append(heading);
    }

    const list = document.createElement("ul");
    list.className = "link-list";
    list.setAttribute("role", "list");
    items.forEach((item) => list.append(item));
    section.append(list);
    sections.append(section);
  });
  container.replaceChildren(sections);

  status.textContent = groups.size ? "" : "Nenhum link disponível no momento.";
  status.hidden = groups.size > 0;
};

const getOrder = ({ order }) => (Number.isFinite(order) ? order : Number.MAX_VALUE);
const status = document.querySelector("#link-status");
status.hidden = false;
status.textContent = "Carregando links…";

readJson("./data/config.json")
  .then(renderProfile)
  .catch((error) => {
    document.querySelector("#footer").hidden = true;
    console.warn("As informações do trio não puderam ser carregadas.", error);
  })
  .finally(() => document.querySelector("#footer").removeAttribute("data-loading"));

readJson("./data/links.json")
  .then(renderLinks)
  .catch((error) => {
    status.textContent =
      "Os links não puderam ser carregados. Atualize a página para tentar novamente.";
    console.warn("Erro ao carregar os links.", error);
  });
