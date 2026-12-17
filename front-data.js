import { readProjectBySlug, readPublishedArticles, readPublishedProjects } from "./supabase-client.js";

const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const listValue = (value) => Array.isArray(value) ? value : value ? [value] : [];
const formatArticleDate = (value) => value ? new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value)).replace(/\//g, "-") : "";

function projectCard(project) {
  const tags = listValue(project.tags);
  const meta = [project.category, tags[0]].filter(Boolean);
  return `<a class="work-card" href="./project-detail.html?project=${encodeURIComponent(project.slug)}"><div class="thumb">${project.cover_image ? `<img class="project-thumb-image" src="${escapeHtml(project.cover_image)}" alt="${escapeHtml(project.cover_alt || project.title)}" loading="lazy" />` : ""}</div><div class="card-body"><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(meta.join("　•　"))}</p><span class="card-arrow">→</span></div></a>`;
}

function sectionImages(section) {
  return Array.isArray(section?.images) ? section.images.map((image) => typeof image === "string" ? { url: image, alt: section.title || "项目图片" } : image).filter((image) => image?.url) : [];
}

function renderSectionImages(selector, section) {
  const container = document.querySelector(selector);
  const images = sectionImages(section);
  if (!container || !images.length) return false;
  container.hidden = false;
  container.innerHTML = images.map((image, index) => `<img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.alt || `${section.title || "项目图片"} ${index + 1}`)}" loading="lazy" />`).join("");
  return true;
}

const defaultCardIcons = {
  goals: [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4a13 13 0 0 1 0 16M12 4a13 13 0 0 0 0 16" /></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 18 5-5 3 2 6-8" /><path d="M15 7h4v4" /></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>',
  ],
  research: [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M3 21a6 6 0 0 1 12 0M14 21a5 5 0 0 1 7 0" /></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="m17 7 4-4M16 8l5-5" /></svg>',
  ],
};

function renderDetailCards(selector, section, sectionKey) {
  const container = document.querySelector(selector);
  const cards = Array.isArray(section?.cards) ? section.cards.filter((card) => card && (card.title || card.subtitle || card.icon)) : [];
  if (!container || !cards.length) return false;
  container.innerHTML = cards.map((card, index) => {
    const icon = card.icon ? `<img class="mini-card-icon" src="${escapeHtml(card.icon)}" alt="" loading="lazy" />` : (defaultCardIcons[sectionKey]?.[index] || "");
    const subtitle = card.subtitle ? `<span>${escapeHtml(card.subtitle)}</span>` : "";
    const items = Array.isArray(card.items) && card.items.length ? `<ul>${card.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "";
    return `<div class="mini-card">${icon}<strong>${escapeHtml(card.title || "")}</strong>${subtitle}${items}</div>`;
  }).join("");
  return true;
}

async function renderHomeProjects() {
  const grid = document.querySelector(".work-grid");
  if (!grid) return;
  const fallbackProjects = [...grid.querySelectorAll(".work-card")].map((card) => ({
    slug: new URL(card.href).searchParams.get("project"),
    fallbackHtml: card.outerHTML,
  }));
  try {
    const { data, error } = await readPublishedProjects({ featuredOnly: true });
    if (error) return;
    const publishedProjects = Array.isArray(data) ? data : [];
    const publishedSlugs = new Set(publishedProjects.map((project) => project.slug));
    const defaultProjects = fallbackProjects.filter((project) => !publishedSlugs.has(project.slug));
    const projects = [...publishedProjects, ...defaultProjects].slice(0, 8);
    if (projects.length) grid.innerHTML = projects.map((project) => project.fallbackHtml || projectCard(project)).join("");
  } catch {
    // Keep the existing HTML cards as a visual fallback if Supabase is unavailable.
  }
}

async function renderProjectDetail() {
  const slug = new URLSearchParams(window.location.search).get("project");
  if (!slug || !document.querySelector("#project-title")) return;
  try {
    const { data, error } = await readProjectBySlug(slug);
    if (error || !data) return;
    const setText = (selector, value) => { const node = document.querySelector(selector); if (node && value != null) node.textContent = value; };
    setText("#project-title", data.title);
    setText("#project-subtitle", data.subtitle || data.summary || "");
    setText("#project-summary", data.summary || "");
    setText("#project-period", data.project_date || "");
    setText("#project-role", data.role || "");
    setText("#project-overview", data.summary || "");
    document.title = `${data.title} - Ayling`;
    const tags = document.querySelector("#project-tags");
    if (tags) tags.innerHTML = listValue(data.tags).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
    const heroImage = document.querySelector(".project-hero-visual img");
    if (heroImage && data.cover_image) { heroImage.src = data.cover_image; heroImage.alt = data.cover_alt || data.title; }
    const sections = new Map((Array.isArray(data.content) ? data.content : []).map((section) => [section.section, section]));
    const setSectionDescription = (sectionKey, selector) => {
      const section = sections.get(sectionKey);
      if (section?.description) setText(selector, section.description);
      return section;
    };
    setSectionDescription("overview", "#project-overview");
    setSectionDescription("goals", "#project-goals");
    setSectionDescription("research", "#project-research");
    setSectionDescription("challenge", "#project-challenge");
    setSectionDescription("visual", "#project-visual-description");
    setSectionDescription("results", "#project-results");
    renderSectionImages("#project-overview-images", sections.get("overview"));
    renderSectionImages("#project-goals-images", sections.get("goals"));
    renderSectionImages("#project-research-images", sections.get("research"));
    renderDetailCards("#project-goal-cards", sections.get("goals"), "goals");
    renderDetailCards("#project-research-cards", sections.get("research"), "research");
    if (renderSectionImages("#project-architecture-image", sections.get("architecture"))) document.querySelector(".flow-map").hidden = true;
    if (renderSectionImages("#project-lowfi-images", sections.get("lowfi"))) document.querySelector("#project-wireframes").hidden = true;
    if (renderSectionImages("#project-highfi-images", sections.get("visual"))) { document.querySelector("#project-device-fallback").hidden = true; document.querySelector("#project-visual-fallback").hidden = true; }
    renderSectionImages("#project-challenge-images", sections.get("challenge"));
    renderSectionImages("#project-results-images", sections.get("results"));
  } catch {
    // detail.js keeps the existing static project fallback.
  }
}

async function renderKnowledgeArticles() {
  const grid = document.querySelector("#articles");
  if (!grid) return;
  const fallbackCards = [...grid.querySelectorAll(".article-card")];
  try {
    const { data, error } = await readPublishedArticles({ category: "knowledge" });
    if (error || !Array.isArray(data) || !data.length) return;
    const renderArticleCard = (article, fallback) => {
      const image = fallback.querySelector(".article-image");
      const imageClass = article.cover_image ? "article-image has-cover" : (image?.className || "article-image");
      const coverStyle = article.cover_image ? ` style="background-image:url(&quot;${escapeHtml(article.cover_image)}&quot;)"` : "";
      const label = escapeHtml(listValue(article.tags)[0] || "设计思考");
      const date = formatArticleDate(article.updated_at || article.created_at);
      return `<a class="article-card" href="./method-article.html?article=${encodeURIComponent(article.slug)}"><div class="${escapeHtml(imageClass)}"${coverStyle}></div><div class="article-copy"><span>${label}</span><h3>${escapeHtml(article.title)}</h3><small>${date}</small><b>↗</b></div></a>`;
    };
    const usedSlugs = new Set();
    const dynamicCards = data.map((article, index) => {
      usedSlugs.add(article.slug);
      return renderArticleCard(article, fallbackCards[index % fallbackCards.length]);
    });
    const fallbackHtml = fallbackCards
      .filter((fallback) => !usedSlugs.has(new URL(fallback.href).searchParams.get("article")))
      .map((fallback) => fallback.outerHTML);
    grid.innerHTML = [...dynamicCards, ...fallbackHtml].slice(0, fallbackCards.length).join("");
  } catch {
    // Keep the four static cards when Supabase is unavailable.
  }
}

if (document.querySelector(".work-grid")) renderHomeProjects();
if (document.querySelector("#project-title")) renderProjectDetail();
if (document.querySelector("#articles")) renderKnowledgeArticles();
