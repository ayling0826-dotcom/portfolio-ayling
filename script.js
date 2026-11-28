const body = document.body;
const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".site-nav a");

const setScrolledHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 16);
};

navToggle.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

setScrolledHeader();
window.addEventListener("scroll", setScrolledHeader, { passive: true });

const languageToggle = document.querySelector("[data-language-toggle]");
const languageLabels = {
  zh: {
    nav: ["首页", "作品集", "方法论", "资源", "关于我"],
    contact: "联系我",
    works: "查看作品",
    resume: "下载简历",
  },
  en: {
    nav: ["Home", "Projects", "Methodology", "Resources", "About"],
    contact: "Contact me",
    works: "View work",
    resume: "Download resume",
  },
};

const setTextKeepingIcon = (element, textValue) => {
  const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  if (textNode) textNode.textContent = textValue;
};

const setLanguage = (language) => {
  const labels = languageLabels[language];
  document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  document.documentElement.dataset.language = language;
  document.querySelectorAll(".site-nav a").forEach((link, index) => {
    if (labels.nav[index]) setTextKeepingIcon(link, labels.nav[index]);
  });
  document.querySelectorAll(".contact-button").forEach((button) => {
    if (button.classList.contains("print-resume")) {
      setTextKeepingIcon(button, labels.resume);
    } else if (button.classList.contains("cta-button") || button.closest(".method-cta") || button.closest(".detail-cta") || button.closest(".hero-actions")) {
      setTextKeepingIcon(button, labels.contact === "Contact me" ? labels.contact : labels.contact);
    } else {
      setTextKeepingIcon(button, labels.contact);
    }
  });
  document.querySelectorAll(".hero-actions .contact-button").forEach((button) => setTextKeepingIcon(button, labels.works));
  document.querySelectorAll(".hero-secondary-button").forEach((button) => setTextKeepingIcon(button, labels.resume));
  if (languageToggle) languageToggle.setAttribute("aria-pressed", String(language === "en"));
  localStorage.setItem("ayling-language", language);
};

if (languageToggle) {
  languageToggle.addEventListener("click", () => {
    const nextLanguage = document.documentElement.dataset.language === "en" ? "zh" : "en";
    setLanguage(nextLanguage);
  });
  setLanguage(localStorage.getItem("ayling-language") || "zh");
}
