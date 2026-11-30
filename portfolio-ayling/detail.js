const projectData = {
  "intertex-saudi": {
    title: "Intertex Saudi",
    subtitle: "沙特国际纺织展官方网站",
    tags: ["Web Design", "UX Design", "International Exhibition"],
  },
  "homeshow-vietnam": {
    title: "HomeShow Vietnam",
    subtitle: "越南家居展览数字体验",
    tags: ["Web Design", "UX Design", "Exhibition Experience"],
  },
  "smart-home-app": {
    title: "Smart Home App",
    subtitle: "让家居控制更简单的移动体验",
    tags: ["Mobile App", "UI Design", "Smart Home"],
  },
  "fitness-health-app": {
    title: "Fitness & Health App",
    subtitle: "帮助用户坚持健康生活的数字产品",
    tags: ["Mobile App", "UX Design", "Health Product"],
  },
  "future-pay": {
    title: "Future Pay",
    subtitle: "面向下一代用户的支付产品体验",
    tags: ["Mobile App", "Fintech", "Product Design"],
  },
  "3d-icon-set": {
    title: "3D Icon Set",
    subtitle: "一套轻盈、柔和的三维视觉图标",
    tags: ["3D Design", "Visual Design", "Icon System"],
  },
  "brand-identity": {
    title: "Brand Identity Design",
    subtitle: "为数字工作室建立可延展的品牌识别",
    tags: ["Brand Design", "Visual Identity", "Art Direction"],
  },
  "motion-exploration": {
    title: "Motion Exploration",
    subtitle: "探索光线、曲线与界面动效的关系",
    tags: ["Motion Design", "Animation", "Visual Study"],
  },
};

const params = new URLSearchParams(window.location.search);
let storedProject;
try {
  const projects = JSON.parse(localStorage.getItem("ayling-projects") || "[]");
  storedProject = projects.find((project) => project.slug === params.get("project"));
} catch {
  storedProject = null;
}

const data = { ...(projectData[params.get("project")] || projectData["intertex-saudi"]), ...(storedProject || {}) };
const title = document.querySelector("#project-title");
const subtitle = document.querySelector("#project-subtitle");
const tags = document.querySelector("#project-tags");

title.textContent = data.title;
subtitle.textContent = data.subtitle;
tags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join("");
document.querySelector("#project-summary").textContent = data.summary || "";
document.querySelector("#project-period").textContent = data.period || "";
document.querySelector("#project-role").textContent = data.role || "";
document.querySelector("#project-overview").textContent = data.overview || "";
document.querySelector("#project-goals").textContent = data.goals || "";
document.querySelector("#project-research").textContent = data.research || "";
document.querySelector("#project-challenge").textContent = data.challenge || "";
document.querySelector("#project-results").textContent = data.results || "";
document.title = `${data.title} - Ayling`;

const renderManagedImage = (container, source, alt) => {
  if (!source) return;
  container.hidden = false;
  container.innerHTML = `<img src="${source}" alt="${alt}" loading="lazy" />`;
};

const renderManagedImageGrid = (container, sources, alt) => {
  const normalizedSources = Array.isArray(sources) ? sources : sources ? [sources] : [];
  if (!normalizedSources.length) return false;
  container.hidden = false;
  container.innerHTML = normalizedSources.map((source, index) => `<img src="${source}" alt="${alt} ${index + 1}" loading="lazy" />`).join("");
  return true;
};

if (data.architectureImage) {
  document.querySelector(".flow-map").hidden = true;
  renderManagedImage(document.querySelector("#project-architecture-image"), data.architectureImage, "信息架构图");
}

if (renderManagedImageGrid(document.querySelector("#project-lowfi-images"), data.lowFiImages, "低保真原型图")) {
  document.querySelector("#project-wireframes").hidden = true;
}

if (renderManagedImageGrid(document.querySelector("#project-highfi-images"), data.highFiImages, "高保真 UI 展示图")) {
  document.querySelector("#project-device-fallback").hidden = true;
  document.querySelector("#project-visual-fallback").hidden = true;
}
