# Ayling Portfolio CMS — 后台管理系统需求文档

**版本：** V1.0  
**项目名称：** Ayling Admin  
**系统定位：** 个人作品集与内容资产管理后台  
**数据库：** Supabase  
**部署环境：** GitHub Pages  
**现有前台：** 保留，不整体重构

---

# 一、项目目标

为现有 Ayling Portfolio 网站开发一个轻量级后台，只管理以下三类内容：

1. 作品资产 Projects
2. 知识资产 Knowledge
3. 资源资产 Resources

不管理以下内容：

- 首页个人介绍
- 关于我页面
- 个人简历
- 联系方式
- 网站导航
- 固定页面文案

以上内容继续通过修改现有前端代码维护。

后台负责内容新增、编辑、删除、图片上传、排序、草稿和发布。前台从 Supabase 获取已发布内容。

# 二、后台导航

## 1. Dashboard

显示：

- 作品总数
- 知识文章总数
- 资源总数
- 已发布数量
- 草稿数量
- 最近更新内容
- 快捷新增入口

## 2. 作品管理 Projects

功能：

- 作品列表
- 新增作品
- 编辑作品
- 删除作品
- 上传封面
- 上传项目详情图片
- 编辑项目详情模块
- 调整项目顺序
- 设置首页精选
- 草稿、发布、下线

## 3. 知识管理 Knowledge

功能：

- 文章列表
- 新增文章
- 编辑文章
- 删除文章
- Markdown 编辑器
- 上传文章封面
- 文章分类和标签
- 发布状态管理

## 4. 资源管理 Resources

功能：

- 资源列表
- 新增资源
- 编辑资源
- 删除资源
- 上传资源封面
- 资源分类
- 资源外部链接
- 免费/付费标识
- 资源状态管理

---

# 三、数据库字段

## 1. Projects（作品表）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | UUID | 自动 | 主键 |
| title | Text | 是 | 中文项目名称 |
| title_en | Text | 否 | 英文项目名称 |
| slug | Text | 是 | 唯一 URL 标识 |
| category | Text | 是 | 项目分类 |
| tags | Text[] | 否 | 项目标签 |
| summary | Text | 是 | 项目简介 |
| cover_image | Text | 是 | 封面图片 URL |
| cover_alt | Text | 否 | 封面替代文本 |
| project_date | Text | 否 | 项目周期 |
| role | Text | 否 | 担任角色 |
| tools | Text[] | 否 | 使用工具 |
| project_type | Text | 否 | 商业/个人/练习 |
| content | JSONB | 是 | 项目详情模块 |
| is_featured | Boolean | 否 | 首页精选 |
| sort_order | Integer | 否 | 排序 |
| status | Text | 是 | draft/published/archived |
| created_at | Timestamp | 自动 | 创建时间 |
| updated_at | Timestamp | 自动 | 更新时间 |

### 项目分类建议

- UI Design
- UX Design
- Web Design
- Landing Page
- Brand Design
- Motion Design
- Other

### 项目详情 content 结构

采用 JSONB 数组保存内容模块，支持自由添加和排序。

支持以下模块类型：

| 模块 | 类型 | 用途 |
|---|---|---|
| text | 文本 | 项目介绍、背景、设计思考 |
| image | 图片 | 单张大图 |
| gallery | 图片组 | 多张图片展示 |
| video | 视频 | 视频展示 |
| metrics | 数据 | 项目成果和数据 |
| quote | 引用 | 重点观点或总结 |

数据示例：

    [
      {
        "id": "block-001",
        "type": "text",
        "title": "项目概述",
        "content": "项目背景和项目介绍..."
      },
      {
        "id": "block-002",
        "type": "gallery",
        "title": "视觉设计",
        "images": [
          {
            "url": "图片地址",
            "alt": "设计展示图",
            "caption": "首页设计"
          }
        ]
      }
    ]

要求：

- 支持添加和删除模块。
- 支持拖拽调整模块顺序。
- 支持修改模块标题。
- 支持单张图片和多图上传。
- 支持文本和图片混合排版。
- 不同项目允许使用不同模块组合。
- 模块 ID 必须唯一且稳定。

## 2. Articles（知识与资源表）

知识文章和资源文章共用一张表，通过 category 区分。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | UUID | 自动 | 主键 |
| title | Text | 是 | 中文标题 |
| title_en | Text | 否 | 英文标题 |
| slug | Text | 是 | 唯一 URL 标识 |
| category | Text | 是 | knowledge/resource |
| tags | Text[] | 否 | 文章标签 |
| summary | Text | 是 | 文章摘要 |
| cover_image | Text | 否 | 封面图片 |
| content | Text | 否 | Markdown 正文 |
| resource_type | Text | 否 | 资源类型 |
| resource_url | Text | 否 | 资源外部链接 |
| resource_source | Text | 否 | 资源来源 |
| recommendation | Text | 否 | 个人推荐理由 |
| is_free | Boolean | 否 | 是否免费 |
| availability | Text | 否 | 资源可用状态 |
| is_featured | Boolean | 否 | 是否精选 |
| sort_order | Integer | 否 | 排序 |
| published_at | Timestamp | 否 | 发布时间 |
| status | Text | 是 | draft/published/archived |
| created_at | Timestamp | 自动 | 创建时间 |
| updated_at | Timestamp | 自动 | 更新时间 |

### Knowledge 知识文章

category = knowledge

标签建议：

- Design Thinking
- UI Design
- UX Design
- Design System
- Workflow
- AI
- Personal Growth

使用字段：

- title
- title_en
- slug
- tags
- summary
- cover_image
- content
- published_at
- status

正文使用 Markdown 编辑器，支持标题、段落、列表、引用、图片、链接和代码块。

### Resources 资源文章

category = resource

资源类型：

- Design Tool
- AI Tool
- Website
- Plugin
- Material
- Tutorial
- Inspiration
- Other

使用字段：

- title
- slug
- category
- tags
- summary
- cover_image
- resource_type
- resource_url
- resource_source
- recommendation
- is_free
- availability
- status

资源管理界面可以采用卡片列表，展示封面、名称、类型、资源链接和推荐理由。

---

# 四、媒体文件管理

不需要独立开发复杂媒体管理系统。

统一使用 Supabase Storage，建立一个 Bucket：

portfolio-assets

目录结构：

    portfolio-assets/
    ├── projects/
    │   ├── intertex-saudi/
    │   ├── uaec/
    │   └── homeshow-vietnam/
    ├── knowledge/
    └── resources/

要求：

1. 支持 JPG、PNG、WebP、SVG 等格式。
2. 支持图片上传和预览。
3. 上传成功后返回图片 URL。
4. 自动将 URL 保存到对应内容字段。
5. 支持替换图片。
6. 删除图片前检查是否被引用。
7. 图片文件名尽量使用唯一文件名，避免覆盖旧文件。

图片和数据库记录分开存储：

- 图片文件保存在 Storage。
- 图片 URL 保存在 Projects 或 Articles 表中。

---

# 五、后台交互要求

## 1. 内容列表

每个管理模块统一采用：

- 搜索
- 分类筛选
- 状态筛选
- 新增按钮
- 编辑按钮
- 删除按钮
- 排序功能

列表展示：

- 封面
- 标题
- 分类
- 状态
- 更新时间
- 操作入口

## 2. 内容编辑

- 支持新建和编辑。
- 支持保存草稿。
- 支持发布。
- 支持下线。
- 支持删除。
- 保存时校验必填字段。
- slug 必须唯一。
- 发布前提供预览。

## 3. 发布逻辑

状态定义：

- draft：草稿
- published：已发布
- archived：已下线

前台只读取 published 状态的内容。

草稿和下线内容不允许公开访问。

## 4. 图片上传

- 点击上传或拖拽上传。
- 支持图片预览。
- 支持上传进度。
- 上传成功后自动回填 URL。
- 支持替换图片。

---

# 六、前后台数据连接

## 前台

保留现有网站的页面布局、视觉样式和交互。

将原本写死在 HTML/JavaScript 中的作品和文章数据，逐步替换为 Supabase 数据读取。

数据读取规则：

Projects：

- 读取 status = published 的项目。
- 首页读取 is_featured = true 的项目。
- 项目详情根据 slug 获取。
- 按 sort_order 排序。

Knowledge：

- 读取 category = knowledge 且 status = published 的文章。
- 文章详情根据 slug 获取。

Resources：

- 读取 category = resource 且 status = published 的资源。
- 根据 resource_type 筛选。
- 根据 slug 获取详情。

## 后台

- 通过 Supabase Auth 登录。
- 通过 Supabase API 读取和修改数据。
- 只有管理员可以新增、编辑和删除。
- 前台匿名用户只能读取已发布内容。

---

# 七、开发范围和优先级

## Phase 1：数据库和前台读取

1. 创建 Supabase 项目。
2. 创建 Projects 表。
3. 创建 Articles 表。
4. 创建管理员身份管理。
5. 配置 RLS。
6. 创建 Storage Bucket。
7. 使用测试数据完成前台读取。

## Phase 2：作品管理

1. 作品列表。
2. 新增作品。
3. 编辑作品。
4. 项目封面上传。
5. 项目详情模块编辑器。
6. 图片上传。
7. 草稿和发布。

## Phase 3：知识和资源管理

1. 知识文章管理。
2. Markdown 编辑器。
3. 资源管理。
4. 资源链接管理。
5. 文章和资源发布。

## Phase 4：前后台整合

1. 替换前台静态数据。
2. 项目详情动态读取。
3. 文章详情动态读取。
4. 资源列表动态读取。
5. 测试中英文展示。
6. 测试数据权限和异常情况。

---

# 八、开发约束

1. 开发前先分析现有网站代码结构。
2. 不要直接重构现有网站。
3. 不要修改无关页面的视觉样式。
4. 后台使用独立路由或独立页面。
5. 先完成数据库和数据读取，再开发后台 UI。
6. 不要把 Supabase Service Role Key 放在前端。
7. 所有数据表必须配置 RLS。
8. 不允许草稿内容出现在前台。
9. 删除或修改内容前做好必要的确认。
10. 每个阶段完成后进行独立测试。

**最终目标：让 Ayling Portfolio 保持现有视觉体验，同时拥有一套简单、可靠、可以长期维护的个人内容管理系统。**