const STORAGE_KEY = "ayling-projects";

const seedProjects = [
  ["intertex-saudi", "Intertex Saudi", "沙特国际纺织展官方网站", "Web Design, UX Design, International Exhibition", "为沙特国际纺织展打造专业、国际化的官方品牌网站，助力全球纺织产业的交流与合作。"],
  ["homeshow-vietnam", "HomeShow Vietnam", "越南家居展览数字体验", "Web Design, UX Design, Exhibition Experience", "通过清晰的展会信息结构，帮助用户更快了解展览内容与参展方式。"],
  ["smart-home-app", "Smart Home App", "让家居控制更简单的移动体验", "Mobile App, UI Design, Smart Home", "通过轻量的信息层级与状态反馈，让家庭设备控制变得更直观。"],
  ["fitness-health-app", "Fitness & Health App", "帮助用户坚持健康生活的数字产品", "Mobile App, UX Design, Health Product", "将运动、健康数据和日常目标整合到更容易坚持的体验中。"],
  ["future-pay", "Future Pay", "面向下一代用户的支付产品体验", "Mobile App, Fintech, Product Design", "让复杂的支付信息更清楚，让用户更安心地完成每一次操作。"],
  ["3d-icon-set", "3D Icon Set", "一套轻盈、柔和的三维视觉图标", "3D Design, Visual Design, Icon System", "用统一的光影和材质建立一套可延展的三维图标语言。"],
  ["brand-identity", "Brand Identity Design", "为数字工作室建立可延展的品牌识别", "Brand Design, Visual Identity, Art Direction", "用克制的视觉系统建立更有辨识度的数字工作室品牌。"],
  ["motion-exploration", "Motion Exploration", "探索光线、曲线与界面动效的关系", "Motion Design, Animation, Visual Study", "研究曲线、光线与节奏如何帮助界面表达状态和情绪。"],
].map(([slug, title, subtitle, tags, summary]) => ({ slug, title, subtitle, tags, summary, period: "2024.01 - 2024.04", role: "UI设计师", overview: summary, goals: "提升官网的专业性与国际化形象，优化用户体验，促进更多用户完成关键行动。", research: "我们通过用户访谈、竞品分析与数据研究，总结出用户需求与业务目标。", challenge: "将复杂的信息结构转化为更容易理解和行动的页面体验。", results: "通过优化信息架构与视觉表现，实现更高的用户参与度与转化率。", status: "published" }));

const $ = (selector) => document.querySelector(selector);
const list = $("#project-list");
const form = $("#project-form");
let projects = loadProjects();
let activeSlug = projects[0]?.slug;
const clearedUploads = new Set();
const uploadFields = {
  architectureImage: { input: "#field-architecture-image", preview: "#preview-architecture-image", multiple: false },
  lowFiImages: { input: "#field-lowfi-images", preview: "#preview-lowfi-images", multiple: true },
  highFiImages: { input: "#field-highfi-images", preview: "#preview-highfi-images", multiple: true },
};

function loadProjects() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) && stored.length ? stored : seedProjects;
  } catch {
    return seedProjects;
  }
}

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function renderList() {
  list.innerHTML = projects.map((project) => `<button type="button" class="${project.slug === activeSlug ? "is-active" : ""}" data-project-slug="${project.slug}"><strong>${project.title}</strong><span>${project.status === "draft" ? "草稿" : "已发布"} · ${project.slug}</span></button>`).join("");
  list.querySelectorAll("[data-project-slug]").forEach((button) => button.addEventListener("click", () => selectProject(button.dataset.projectSlug)));
}

function selectProject(slug) {
  activeSlug = slug;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return;
  $("#editor-title").textContent = `编辑：${project.title}`;
  ["title", "slug", "subtitle", "period", "role", "status", "tags", "summary", "overview", "goals", "research", "challenge", "results"].forEach((field) => {
    $(`#field-${field}`).value = Array.isArray(project[field]) ? project[field].join(", ") : project[field] || "";
  });
  $("#preview-project").href = `./project-detail.html?project=${encodeURIComponent(project.slug)}`;
  $("#save-status").textContent = "";
  clearedUploads.clear();
  Object.entries(uploadFields).forEach(([field, config]) => renderUploadPreview(config.preview, project[field] || (config.multiple ? [] : "")));
  renderList();
}

function renderUploadPreview(selector, sources) {
  const preview = $(selector);
  const items = Array.isArray(sources) ? sources : sources ? [sources] : [];
  preview.innerHTML = items.map((source) => `<img src="${source}" alt="已上传图片预览" />`).join("");
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function collectUploads(project) {
  const uploads = {};
  for (const [field, config] of Object.entries(uploadFields)) {
    const files = [...$(config.input).files];
    if (files.length) uploads[field] = config.multiple ? await Promise.all(files.map(fileToDataUrl)) : await fileToDataUrl(files[0]);
    else if (clearedUploads.has(field)) uploads[field] = config.multiple ? [] : "";
    else uploads[field] = project[field] || (config.multiple ? [] : "");
  }
  return uploads;
}

function readForm() {
  const value = (field) => $(`#field-${field}`).value.trim();
  return {
    slug: value("slug"), title: value("title"), subtitle: value("subtitle"), period: value("period"), role: value("role"), status: value("status"),
    tags: value("tags").split(",").map((item) => item.trim()).filter(Boolean), summary: value("summary"), overview: value("overview"), goals: value("goals"), research: value("research"), challenge: value("challenge"), results: value("results"),
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const nextProject = readForm();
  if (!nextProject.slug || !nextProject.title) return;
  const duplicate = projects.some((project) => project.slug === nextProject.slug && project.slug !== activeSlug);
  if (duplicate) return;
  const currentProject = projects.find((project) => project.slug === activeSlug) || {};
  Object.assign(nextProject, await collectUploads(currentProject));
  const index = projects.findIndex((project) => project.slug === activeSlug);
  if (index === -1) projects.push(nextProject);
  else projects[index] = nextProject;
  activeSlug = nextProject.slug;
  try {
    saveProjects();
  } catch {
    $("#save-status").textContent = "保存失败：图片过大，请压缩后再上传";
    return;
  }
  renderList();
  selectProject(activeSlug);
  $("#save-status").textContent = "已保存到当前浏览器";
});

Object.entries(uploadFields).forEach(([field, config]) => {
  $(config.input).addEventListener("change", async () => {
    const files = [...$(config.input).files];
    if (!files.length) return;
    clearedUploads.delete(field);
    const sources = config.multiple ? await Promise.all(files.map(fileToDataUrl)) : await fileToDataUrl(files[0]);
    renderUploadPreview(config.preview, sources);
  });
});

document.querySelectorAll("[data-clear-upload]").forEach((button) => {
  button.addEventListener("click", () => {
    const field = button.dataset.clearUpload;
    const config = uploadFields[field];
    if (!config) return;
    $(config.input).value = "";
    clearedUploads.add(field);
    renderUploadPreview(config.preview, config.multiple ? [] : "");
  });
});

$("#new-project").addEventListener("click", () => {
  const fresh = { slug: `new-project-${Date.now()}`, title: "新项目", subtitle: "项目副标题", tags: ["Web Design"], summary: "", period: "", role: "", overview: "", goals: "", research: "", challenge: "", results: "", status: "draft" };
  projects.push(fresh);
  activeSlug = fresh.slug;
  renderList();
  selectProject(activeSlug);
});

$("#delete-project").addEventListener("click", () => {
  if (projects.length === 1) return;
  projects = projects.filter((project) => project.slug !== activeSlug);
  activeSlug = projects[0].slug;
  saveProjects();
  renderList();
  selectProject(activeSlug);
});

$("#export-data").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "ayling-projects.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

$("#import-data").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported) || !imported.length) throw new Error("Invalid data");
    projects = imported;
    activeSlug = projects[0].slug;
    saveProjects();
    renderList();
    selectProject(activeSlug);
  } catch {
    $("#save-status").textContent = "导入失败，请检查 JSON 文件";
  }
  event.target.value = "";
});

renderList();
selectProject(activeSlug);
