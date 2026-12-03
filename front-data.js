import { readProjectBySlug, readPublishedProjects } from "./supabase-client.js";

const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const listValue = (value) => Array.isArray(value) ? value : value ? [value] : [];

function projectCard(project) {
  const tags = listValue(project.tags);
  const meta = [project.category, tags[0]].filter(Boolean);
  return `<a class="work-card" href="./project-detail.html?project=${encodeURIComponent(project.slug)}"><div class="thumb">${project.cover_image ? `<img class="project-thumb-image" src="${escapeHtml(project.cover_image)}" alt="${escapeHtml(project.cover_alt || project.title)}" loading="lazy" />` : ""}</div><div class="card-body"><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(meta.join("　•　"))}</p><span class="card-arrow">→</span></div></a>`;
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
  } catch {
    // detail.js keeps the existing static project fallback.
  }
}

if (document.querySelector(".work-grid")) renderHomeProjects();
if (document.querySelector("#project-title")) renderProjectDetail();
