import {
  deleteArticle,
  deleteProject,
  getCurrentSession,
  listArticles,
  listProjects,
  requireAdmin,
  saveArticle,
  saveProject,
  signIn,
  signOut,
  uploadAsset,
} from "./cms-client.js";

const $ = (selector) => document.querySelector(selector);
const state = { projects: [], knowledge: [], resources: [], editing: null };

const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const splitList = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
const newId = () => `block-${crypto.randomUUID()}`;
const statusText = { draft: "草稿", published: "已发布", archived: "已下线" };
const detailSections = [
  ["overview", "01 / 项目概述"],
  ["goals", "02 / 设计目标"],
  ["research", "03 / 调研与分析"],
  ["architecture", "04 / 信息架构"],
  ["lowfi", "05 / 低保真原型"],
  ["challenge", "06 / 设计难点与解决方案"],
  ["visual", "07 / 视觉设计"],
  ["results", "08 / 视图成果"],
];
const detailCardDefaults = {
  goals: [
    { title: "提升品牌形象", subtitle: "传递国际化调性", icon: "" },
    { title: "提高注册转化", subtitle: "引导用户完成参展", icon: "" },
    { title: "优化信息架构", subtitle: "快速获取核心信息", icon: "" },
  ],
  research: [
    { title: "用户需求", subtitle: "", icon: "", items: ["快速获取展会信息", "便捷完成参展注册", "多语言切换与本地化体验"] },
    { title: "业务目标", subtitle: "", icon: "", items: ["提升国际市场影响力", "增加海外外参展商数量", "提高官网转化率"] },
  ],
};

function getDetailCardDefaults(sectionKey) {
  return (detailCardDefaults[sectionKey] || []).map((card) => ({
    ...card,
    items: Array.isArray(card.items) ? [...card.items] : undefined,
  }));
}

function showMessage(message, target = "#global-message", tone = "") {
  const element = $(target);
  element.textContent = message || "";
  element.classList.toggle("is-error", tone === "error");
  element.classList.toggle("is-success", tone === "success");
}

function errorMessage(error) {
  const message = error?.message || error?.details || "操作失败，请稍后重试。";
  if (/invalid login credentials/i.test(message)) return "邮箱或密码不正确，请检查后重试。";
  if (/permission denied for table admin_users/i.test(message)) return "登录成功，但管理员表没有开放给已登录用户读取。请在 Supabase 执行 admin_users 的 authenticated SELECT 权限和 RLS 策略。";
  if (/failed to fetch|networkerror|load failed/i.test(message)) return "无法连接 Supabase，请检查网络、Project URL 和发布密钥配置。";
  if (/email not confirmed/i.test(message)) return "这个邮箱还没有完成验证，请先在 Supabase Auth 中确认邮箱。";
  return message;
}

function showError(error, target = "#global-message") {
  showMessage(errorMessage(error), target, "error");
}

function toggleAuthView(isAuthenticated) {
  $("#login-view").hidden = isAuthenticated;
  $("#cms-view").hidden = !isAuthenticated;
}

function statusBadge(status) {
  const className = status === "draft" ? "is-draft" : status === "archived" ? "is-archived" : "";
  return `<span class="status-badge ${className}">${statusText[status] || status || "草稿"}</span>`;
}

function formatDate(value) {
  if (!value) return "未记录时间";
  return new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium" }).format(new Date(value));
}

function renderRows(selector, rows, kind, search = "", status = "") {
  const query = search.trim().toLowerCase();
  const filtered = rows.filter((item) => {
    const matchesSearch = !query || `${item.title} ${item.title_en || ""} ${item.slug}`.toLowerCase().includes(query);
    return matchesSearch && (!status || item.status === status);
  });
  $(selector).innerHTML = filtered.length ? filtered.map((item) => `<article class="content-row"><div><h3>${escapeHtml(item.title)}${statusBadge(item.status)}</h3><p>${escapeHtml(item.slug)} · 更新于 ${formatDate(item.updated_at || item.created_at)}</p></div><div class="row-actions"><button class="admin-secondary" type="button" data-edit-kind="${kind}" data-edit-id="${item.id}">编辑</button><button class="admin-danger" type="button" data-delete-kind="${kind}" data-delete-id="${item.id}">删除</button></div></article>`).join("") : `<p class="admin-message">暂无内容。可以点击右上角新增。</p>`;
}

function renderLists() {
  renderRows("#project-list", state.projects, "project", $("#project-search").value, $("#project-status-filter").value);
  renderRows("#knowledge-list", state.knowledge, "knowledge", $("#knowledge-search").value, $("#knowledge-status-filter").value);
  renderRows("#resource-list", state.resources, "resource", $("#resource-search").value, $("#resource-status-filter").value);
}

function renderDashboard() {
  const all = [...state.projects, ...state.knowledge, ...state.resources];
  const published = all.filter((item) => item.status === "published").length;
  const drafts = all.filter((item) => item.status === "draft").length;
  $("#dashboard-stats").innerHTML = [
    ["作品总数", state.projects.length],
    ["知识文章", state.knowledge.length],
    ["资源总数", state.resources.length],
    ["已发布 / 草稿", `${published} / ${drafts}`],
  ].map(([label, value]) => `<article class="stat-card"><span>${label}</span><strong>${value}</strong></article>`).join("");
  const recent = all.filter((item) => item.updated_at || item.created_at).sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at)).slice(0, 6);
  $("#recent-list").innerHTML = recent.length ? recent.map((item) => `<div class="recent-item"><div><strong>${escapeHtml(item.title)}</strong><span>${item.category === "knowledge" ? "知识文章" : item.category === "resource" ? "资源" : "作品"} · ${formatDate(item.updated_at || item.created_at)}</span></div>${statusBadge(item.status)}</div>`).join("") : `<p class="admin-message">暂无更新记录。</p>`;
}

async function reloadData() {
  const [projects, knowledge, resources] = await Promise.all([listProjects(), listArticles("knowledge"), listArticles("resource")]);
  state.projects = projects;
  state.knowledge = knowledge;
  state.resources = resources;
  renderDashboard();
  renderLists();
}

function setPanel(name) {
  document.body.dataset.activePanel = name;
  document.body.classList.remove("is-editor");
  document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.toggle("is-visible", panel.dataset.panel === name));
  document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("is-active", button.dataset.view === name));
  $("#editor-panel").hidden = true;
}

function value(selector, fallback = "") {
  return $(selector).value || fallback;
}

function setValue(selector, next = "") {
  $(selector).value = next ?? "";
}

function resetEditor(kind, item = {}) {
  state.editing = { kind, id: item.id || null };
  setPanel(kind === "project" ? "projects" : kind === "knowledge" ? "knowledge" : "resources");
  $("#editor-panel").hidden = false;
  document.body.classList.add("is-editor");
  $("#editor-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  $("#editor-overline").textContent = kind === "project" ? "PROJECT EDITOR" : kind === "knowledge" ? "KNOWLEDGE EDITOR" : "RESOURCE EDITOR";
  $("#editor-title").textContent = item.id ? `编辑：${item.title}` : `新增${kind === "project" ? "作品" : kind === "knowledge" ? "知识文章" : "资源"}`;
  setValue("#field-id", item.id);
  setValue("#field-kind", kind);
  setValue("#field-title", item.title);
  setValue("#field-title-en", item.title_en);
  setValue("#field-slug", item.slug);
  setValue("#field-status", item.status || "draft");
  setValue("#field-tags", Array.isArray(item.tags) ? item.tags.join(", ") : item.tags);
  setValue("#field-sort-order", item.sort_order ?? 0);
  setValue("#field-summary", item.summary);
  $("#project-fields").hidden = kind !== "project";
  $("#article-fields").hidden = kind === "project";
  $("#knowledge-fields").hidden = kind !== "knowledge";
  $("#resource-fields").hidden = kind !== "resource";
  if (kind === "project") {
    setValue("#field-category", item.category);
    setValue("#field-project-date", item.project_date);
    setValue("#field-role", item.role);
    setValue("#field-project-type", item.project_type || "commercial");
    setValue("#field-tools", Array.isArray(item.tools) ? item.tools.join(", ") : item.tools);
    setValue("#field-featured", String(Boolean(item.is_featured)));
    setValue("#field-cover-image", item.cover_image);
    setValue("#field-cover-alt", item.cover_alt);
    renderDetailSections(Array.isArray(item.content) ? item.content : []);
  } else {
    setValue("#field-article-cover", item.cover_image);
    if (kind === "knowledge") setValue("#field-content", item.content);
    if (kind === "resource") {
      setValue("#field-resource-type", item.resource_type);
      setValue("#field-resource-source", item.resource_source);
      setValue("#field-is-free", String(item.is_free !== false));
      setValue("#field-availability", item.availability);
      setValue("#field-resource-url", item.resource_url);
      setValue("#field-recommendation", item.recommendation);
    }
    renderMarkdownPreview();
  }
  $("#delete-content").hidden = !item.id;
  showMessage("", "#save-status");
}

function renderBlocks(blocks) {
  $("#blocks-list").innerHTML = blocks.map((block) => blockHtml(block)).join("");
}

function renderDetailSections(content) {
  const saved = new Map((Array.isArray(content) ? content : []).map((section) => [section.section, section]));
  $("#detail-sections-list").innerHTML = detailSections.map(([key, label]) => {
    const section = saved.get(key) || { id: `section-${key}`, section: key, title: label.replace(/^\d+\s*\/\s*/, ""), description: "", images: [] };
    const urls = Array.isArray(section.images) ? section.images.map((image) => typeof image === "string" ? image : image.url).filter(Boolean).join("\n") : "";
    const cardDefaults = getDetailCardDefaults(key);
    const cards = cardDefaults.map((fallback, index) => ({ ...fallback, ...(Array.isArray(section.cards) ? section.cards[index] || {} : {}) }));
    const cardsHtml = cards.length ? `<div class="detail-cards-editor"><div class="section-label"><strong>卡片内容</strong><span class="admin-help">可上传图标并编辑标题、副标题</span></div>${cards.map((card, index) => `<div class="detail-card-editor" data-card-index="${index}" data-card-items="${escapeHtml(JSON.stringify(card.items || []))}"><strong class="detail-card-number">卡片 ${index + 1}</strong><div class="form-grid"><label>Icon URL<input data-card-field="icon" value="${escapeHtml(card.icon || "")}" placeholder="留空使用默认图标" /><input type="file" accept="image/*" data-detail-card-icon-upload /><small>可上传图片替换默认图标。</small></label><label>Title<input data-card-field="title" value="${escapeHtml(card.title || "")}" /></label></div><label>Subtitle<input data-card-field="subtitle" value="${escapeHtml(card.subtitle || "")}" /></label></div>`).join("")}</div>` : "";
    return `<div class="detail-section-editor" data-section-key="${key}" data-section-id="${escapeHtml(section.id || `section-${key}`)}"><div class="section-label"><strong>${label}</strong><span class="admin-help">${key}</span></div><label>模块描述<textarea data-section-field="description" rows="4" placeholder="填写这一模块的文字说明">${escapeHtml(section.description || "")}</textarea></label>${cardsHtml}<label>图片 URL（每行一张，可留空）<textarea data-section-field="images" rows="3" placeholder="https://...">${escapeHtml(urls)}</textarea></label><input type="file" accept="image/*" multiple data-detail-upload /><small>可一次选择多张图片，上传后 URL 会自动填入上方。</small></div>`;
  }).join("");
}

function readDetailSections() {
  return [...document.querySelectorAll(".detail-section-editor")].map((row) => {
    const key = row.dataset.sectionKey;
    const label = detailSections.find(([sectionKey]) => sectionKey === key)?.[1] || key;
    const description = row.querySelector('[data-section-field="description"]').value.trim();
    const urls = row.querySelector('[data-section-field="images"]').value.split("\n").map((url) => url.trim()).filter(Boolean);
    const cards = [...row.querySelectorAll(".detail-card-editor")].map((cardRow) => {
      let items = [];
      try { items = JSON.parse(cardRow.dataset.cardItems || "[]"); } catch { items = []; }
      const card = {
        title: cardRow.querySelector('[data-card-field="title"]').value.trim(),
        subtitle: cardRow.querySelector('[data-card-field="subtitle"]').value.trim(),
        icon: cardRow.querySelector('[data-card-field="icon"]').value.trim(),
      };
      if (items.length) card.items = items;
      return card;
    });
    return { id: row.dataset.sectionId, section: key, title: label.replace(/^\d+\s*\/\s*/, ""), description, ...(cards.length ? { cards } : {}), images: urls.map((url, index) => ({ url, alt: `${label} ${index + 1}` })) };
  });
}

function blockHtml(block = {}) {
  const type = block.type || "text";
  const imageValue = type === "gallery" ? (block.images || []).map((image) => image.url || "").join("\n") : block.url || "";
  return `<div class="block-row" draggable="true" data-block-id="${escapeHtml(block.id || newId())}"><div class="block-toolbar"><select data-field="type"><option value="text" ${type === "text" ? "selected" : ""}>文本</option><option value="image" ${type === "image" ? "selected" : ""}>单张图片</option><option value="gallery" ${type === "gallery" ? "selected" : ""}>图片组</option><option value="video" ${type === "video" ? "selected" : ""}>视频</option><option value="metrics" ${type === "metrics" ? "selected" : ""}>数据</option><option value="quote" ${type === "quote" ? "selected" : ""}>引用</option></select><div class="block-actions"><button type="button" data-move-block="up">上移</button><button type="button" data-move-block="down">下移</button><button class="remove-block" type="button" data-remove-block>删除</button></div></div><label>模块标题<input data-field="title" value="${escapeHtml(block.title)}" /></label><label>模块内容<textarea data-field="content">${escapeHtml(block.content)}</textarea></label><label>图片 URL（图片组每行一个）<input data-field="url" value="${escapeHtml(imageValue)}" /></label><input type="file" accept="image/*" ${type === "gallery" ? "multiple" : ""} data-block-upload /></div>`;
}

function readBlocks() {
  return [...document.querySelectorAll(".block-row")].map((row) => {
    const type = row.querySelector('[data-field="type"]').value;
    const title = row.querySelector('[data-field="title"]').value.trim();
    const content = row.querySelector('[data-field="content"]').value.trim();
    const rawUrls = row.querySelector('[data-field="url"]').value.split("\n").map((url) => url.trim()).filter(Boolean);
    const block = { id: row.dataset.blockId, type, title, content };
    if (type === "gallery") block.images = rawUrls.map((url) => ({ url, alt: title }));
    else if (rawUrls[0]) block.url = rawUrls[0];
    return block;
  });
}

function renderMarkdownPreview() {
  const source = value("#field-content");
  const inline = (value) => value.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const html = escapeHtml(source).split(/\r?\n/).map((line) => {
    if (/^###\s+/.test(line)) return `<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`;
    if (/^##\s+/.test(line)) return `<h2>${inline(line.replace(/^##\s+/, ""))}</h2>`;
    if (/^#\s+/.test(line)) return `<h1>${inline(line.replace(/^#\s+/, ""))}</h1>`;
    return line.trim() ? `<p>${inline(line)}</p>` : "";
  }).join("");
  $("#markdown-preview-content").innerHTML = source ? html : "<span>输入 Markdown 后这里会显示预览。</span>";
}

function currentItem() {
  const source = state.editing.kind === "project" ? state.projects : state.editing.kind === "knowledge" ? state.knowledge : state.resources;
  return source.find((item) => item.id === state.editing.id) || {};
}

function readForm() {
  const kind = state.editing.kind;
  const common = { title: value("#field-title").trim(), title_en: value("#field-title-en").trim(), slug: value("#field-slug").trim(), tags: splitList(value("#field-tags")), summary: value("#field-summary").trim(), status: value("#field-status"), sort_order: Number(value("#field-sort-order", 0)) || 0 };
  if (state.editing.id) common.id = state.editing.id;
  if (kind === "project") return { ...common, category: value("#field-category").trim(), project_date: value("#field-project-date").trim(), role: value("#field-role").trim(), project_type: value("#field-project-type"), tools: splitList(value("#field-tools")), is_featured: value("#field-featured") === "true", cover_image: value("#field-cover-image").trim(), cover_alt: value("#field-cover-alt").trim(), content: readDetailSections() };
  const article = { ...common, category: kind, cover_image: value("#field-article-cover").trim() };
  if (kind === "knowledge") article.content = value("#field-content");
  if (kind === "resource") Object.assign(article, { resource_type: value("#field-resource-type").trim(), resource_source: value("#field-resource-source").trim(), is_free: value("#field-is-free") === "true", availability: value("#field-availability").trim(), resource_url: value("#field-resource-url").trim(), recommendation: value("#field-recommendation").trim() });
  return article;
}

async function saveCurrent(event) {
  event.preventDefault();
  const payload = readForm();
  if (!payload.title || !payload.slug || !payload.summary) return showMessage("标题、slug 和摘要不能为空。", "#save-status");
  showMessage("正在保存…", "#save-status");
  try {
    const saved = state.editing.kind === "project" ? await saveProject(payload) : await saveArticle(payload);
    await reloadData();
    resetEditor(state.editing.kind, saved);
    showMessage("保存成功。", "#save-status");
  } catch (error) {
    showMessage(errorMessage(error), "#save-status");
  }
}

async function removeContent(kind, id) {
  if (!id || !window.confirm("确认删除这条内容吗？删除后无法从后台恢复。")) return;
  try {
    if (kind === "project") await deleteProject(id);
    else await deleteArticle(id);
    await reloadData();
    $("#editor-panel").hidden = true;
    document.body.classList.remove("is-editor");
    showMessage("内容已删除。", "#global-message");
  } catch (error) {
    showMessage(errorMessage(error));
  }
}

async function handleUpload(input) {
  const file = input.files[0];
  if (!file) return;
  try {
    const folder = input.dataset.uploadFolder;
    const url = await uploadAsset(file, folder, value("#field-slug") || "untitled");
    setValue(`#${input.dataset.uploadTarget}`, url);
    showMessage("图片上传成功，保存内容后会写入数据库。", "#save-status");
  } catch (error) {
    showMessage(errorMessage(error), "#save-status");
  }
}

async function handleBlockUpload(input) {
  const row = input.closest(".block-row");
  const files = [...input.files];
  if (!row || !files.length) return;
  try {
    const urls = await Promise.all(files.map((file) => uploadAsset(file, "projects", value("#field-slug") || "untitled")));
    const field = row.querySelector('[data-field="url"]');
    field.value = input.multiple ? urls.join("\n") : urls[0];
    showMessage("模块图片上传成功，保存内容后会写入数据库。", "#save-status");
  } catch (error) {
    showMessage(errorMessage(error), "#save-status");
  }
}

async function handleDetailUpload(input) {
  const row = input.closest(".detail-section-editor");
  const files = [...input.files];
  if (!row || !files.length) return;
  try {
    const urls = await Promise.all(files.map((file) => uploadAsset(file, "projects", value("#field-slug") || "untitled")));
    const field = row.querySelector('[data-section-field="images"]');
    const current = field.value.split("\n").map((url) => url.trim()).filter(Boolean);
    field.value = [...current, ...urls].join("\n");
    showMessage(`${urls.length} 张模块图片上传成功，保存内容后会写入数据库。`, "#save-status");
  } catch (error) {
    showMessage(errorMessage(error), "#save-status");
  }
}

async function handleDetailCardIconUpload(input) {
  const row = input.closest(".detail-card-editor");
  const file = input.files[0];
  if (!row || !file) return;
  try {
    const url = await uploadAsset(file, "projects", value("#field-slug") || "untitled");
    row.querySelector('[data-card-field="icon"]').value = url;
    showMessage("卡片图标上传成功，保存内容后会写入数据库。", "#save-status");
  } catch (error) {
    showMessage(errorMessage(error), "#save-status");
  }
}

function bindEvents() {
  $("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector("button[type=submit]");
    button.disabled = true;
    showMessage("正在登录…", "#login-message");
    try {
      const session = await signIn(value("#login-email"), value("#login-password"));
      const admin = await requireAdmin(session.user.id);
      if (!admin) throw new Error("当前账号不在 admin_users 管理员名单中。");
      await enterCms(session);
    } catch (error) {
      showError(error, "#login-message");
    } finally {
      button.disabled = false;
    }
  });
  $("#logout-button").addEventListener("click", async () => { await signOut(); toggleAuthView(false); });
  $("#close-editor").addEventListener("click", () => { $("#editor-panel").hidden = true; document.body.classList.remove("is-editor"); });
  $("#content-form").addEventListener("submit", saveCurrent);
  $("#field-content").addEventListener("input", renderMarkdownPreview);
  $("#add-block").addEventListener("click", () => $("#blocks-list").insertAdjacentHTML("beforeend", blockHtml({ id: newId(), type: "text" })));
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => setPanel(button.dataset.view)));
  document.querySelectorAll("[data-create]").forEach((button) => button.addEventListener("click", () => resetEditor(button.dataset.create)));
  ["project", "knowledge", "resource"].forEach((kind) => { const prefix = kind === "project" ? "project" : kind; $(`#${prefix}-search`).addEventListener("input", renderLists); $(`#${prefix}-status-filter`).addEventListener("change", renderLists); });
  document.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-id]");
    if (edit) { const list = edit.dataset.editKind === "project" ? state.projects : edit.dataset.editKind === "knowledge" ? state.knowledge : state.resources; resetEditor(edit.dataset.editKind, list.find((item) => item.id === edit.dataset.editId)); return; }
    const remove = event.target.closest("[data-delete-id]");
    if (remove) removeContent(remove.dataset.deleteKind, remove.dataset.deleteId);
    if (event.target.matches("[data-remove-block]")) event.target.closest(".block-row").remove();
    if (event.target.matches("[data-move-block]")) { const row = event.target.closest(".block-row"); const sibling = event.target.dataset.moveBlock === "up" ? row.previousElementSibling : row.nextElementSibling; if (sibling) event.target.dataset.moveBlock === "up" ? row.parentElement.insertBefore(row, sibling) : row.parentElement.insertBefore(sibling, row); }
  });
  document.addEventListener("dragstart", (event) => {
    const row = event.target.closest(".block-row");
    if (!row) return;
    row.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", row.dataset.blockId);
  });
  document.addEventListener("dragover", (event) => {
    if (event.target.closest(".block-row")) event.preventDefault();
  });
  document.addEventListener("drop", (event) => {
    const target = event.target.closest(".block-row");
    const draggedId = event.dataTransfer.getData("text/plain");
    const dragged = document.querySelector(`.block-row[data-block-id="${CSS.escape(draggedId)}"]`);
    if (!target || !dragged || target === dragged) return;
    event.preventDefault();
    const rect = target.getBoundingClientRect();
    target.parentElement.insertBefore(dragged, event.clientY < rect.top + rect.height / 2 ? target : target.nextElementSibling);
  });
  document.addEventListener("dragend", (event) => event.target.closest(".block-row")?.classList.remove("is-dragging"));
  document.addEventListener("change", (event) => { if (event.target.matches("[data-upload-target]")) handleUpload(event.target); if (event.target.matches("[data-block-upload]")) handleBlockUpload(event.target); if (event.target.matches("[data-detail-upload]")) handleDetailUpload(event.target); if (event.target.matches("[data-detail-card-icon-upload]")) handleDetailCardIconUpload(event.target); if (event.target.matches('[data-field="type"]')) { const row = event.target.closest(".block-row"); row.querySelector('[data-block-upload]').multiple = event.target.value === "gallery"; } });
}

async function enterCms(session) {
  toggleAuthView(true);
  $("#admin-email").textContent = session.user.email || "管理员";
  try { await reloadData(); } catch (error) { showError(error); }
}

async function init() {
  bindEvents();
  try {
    const session = await getCurrentSession();
    if (!session) return toggleAuthView(false);
    const admin = await requireAdmin(session.user.id);
    if (!admin) throw new Error("当前账号不在 admin_users 管理员名单中。");
    await enterCms(session);
  } catch (error) {
    toggleAuthView(false);
    showError(error, "#login-message");
  }
}

init();
