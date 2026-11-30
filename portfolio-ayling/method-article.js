const methodArticles = {
  "valuable-design": ["DESIGN THINKING", "如何做出更有价值的设计？"],
  "efficient-workflow": ["WORKFLOW", "设计师的高效工作流：从混乱到有序"],
  "simplicity": ["DESIGN PRINCIPLE", "少即是多：关于简约设计的思考"],
  "figma-tips": ["DESIGN TOOL", "Figma 进阶技巧：提升设计效率的 5 个方法"],
  "user-centered": ["PRINCIPLE", "以用户为中心：从需求到体验"],
  "business-led": ["PRINCIPLE", "以业务为导向：让设计创造价值"],
  "simple-effective": ["PRINCIPLE", "简单而有效：减少复杂度"],
  "continuous-iteration": ["PRINCIPLE", "持续迭代：让方案越来越好"],
  understand: ["PROCESS 01", "理解问题：明确目标与挑战"],
  research: ["PROCESS 02", "调研分析：洞察用户与市场"],
  define: ["PROCESS 03", "定义策略：制定设计方向"],
  design: ["PROCESS 04", "设计方案：探索创意与方案"],
  validate: ["PROCESS 05", "验证优化：用数据验证效果"],
};

const currentArticle = methodArticles[new URLSearchParams(window.location.search).get("article")] || methodArticles["valuable-design"];
document.querySelector("#article-type").textContent = currentArticle[0];
document.querySelector("#article-title").textContent = currentArticle[1];
document.title = `${currentArticle[1]} - Ayling`;
