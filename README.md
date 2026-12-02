# 社交媒体舆情监控看板

> 一个基于 **Vue 3 + Node.js + MySQL** 的全栈社交媒体舆情分析系统，支持话题热度排行、情感趋势分析、关键词云、平台对比等多维度可视化。

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.x-646cff?logo=vite&logoColor=white)
![Element Plus](https://img.shields.io/badge/Element%20Plus-2.14-409EFF)
![ECharts](https://img.shields.io/badge/ECharts-5.6-aa344d)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)

---

## 一、项目简介

面向社交媒体运营与品牌公关场景，对全网舆情话题进行统一采集、聚合与可视化分析，帮助运营人员快速掌握：

- **话题热度**：哪些话题正在爆发，热度排行如何
- **情感倾向**：正面 / 中性 / 负面的占比与变化趋势
- **关键词分布**：舆论关注的核心词汇与权重
- **平台差异**：微博、抖音、知乎、小红书等平台的热度与情感差异

## 二、功能截图

### 1. 舆情监控看板（首页）

统计卡片 + 话题热度 TOP10 + 情感分布 + 关键词云 + 情感趋势 + 平台分布。

![舆情监控看板](screenshots/dashboard.png)

### 2. 话题列表

支持按关键词、来源平台、热度趋势组合筛选，表格分页展示。

![话题列表](screenshots/topics.png)

### 3. 深度分析

可切换分析周期（近 7 天 / 近 30 天），查看整体情感分布与情感堆叠趋势。

![深度分析](screenshots/analysis.png)

### 4. 平台对比

各平台话题数、评论数、热度总览，以及雷达图多维对比。

![平台对比](screenshots/platforms.png)

### 5. 登录页

![登录页](screenshots/login-page.png)

## 三、技术栈

| 层次 | 技术选型 |
| --- | --- |
| 前端框架 | Vue 3（组合式 API `<script setup>`） |
| 构建工具 | Vite 8 |
| UI 组件库 | Element Plus + @element-plus/icons-vue |
| 可视化 | ECharts 5 + echarts-wordcloud |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| HTTP 请求 | Axios（统一封装 + 拦截器） |
| 后端框架 | Node.js + Express 5 |
| 数据库 | MySQL 8.0（mysql2 连接池） |
| 开发提效 | concurrently（一键启动前后端） |

## 四、项目结构

```
kfproject/
├── server/
│   └── index.js                  # Express 服务 + MySQL 数据接口
├── src/
│   ├── api/
│   │   └── index.js              # Axios 实例封装（统一错误处理）
│   ├── components/               # 可复用图表组件
│   │   ├── EChart.vue            # ECharts 基础封装（自适应、销毁）
│   │   ├── TopicHotChart.vue     # 话题热度排行柱状图
│   │   ├── SentimentPie.vue      # 情感分布环形图
│   │   ├── SentimentTrendChart.vue # 情感趋势面积图
│   │   └── WordCloud.vue         # 关键词云
│   ├── router/
│   │   └── index.js              # 路由配置
│   ├── stores/
│   │   └── opinion.js            # Pinia 全局状态
│   ├── views/
│   │   ├── Dashboard.vue         # 舆情监控看板
│   │   ├── Topics.vue            # 话题列表
│   │   ├── TopicDetail.vue       # 话题详情
│   │   ├── Analysis.vue          # 深度分析
│   │   ├── Platforms.vue         # 平台对比
│   │   └── Login.vue             # 登录页
│   ├── App.vue                   # 主布局（侧边栏 + 顶栏）
│   ├── main.js
│   └── style.css
├── screenshots/                  # 项目运行截图
├── vite.config.js                # Vite 配置（含 /api 代理）
├── package.json
└── README.md
```

## 五、数据库设计

数据库名：`social_opinion`（字符集 `utf8mb4`）

| 表名 | 说明 | 关键字段 |
| --- | --- | --- |
| `opinion_topics` | 舆情话题表 | `title`、`platform`、`hot_value`、`comment_count`、`trend` |
| `opinion_comments` | 舆情评论表 | `topic_id`、`content`、`sentiment`、`like_count` |
| `opinion_keywords` | 关键词表 | `topic_id`、`keyword`、`weight`、`sentiment_score` |
| `sentiment_trends` | 情感趋势表 | `topic_id`、`stat_date`、`positive`、`neutral`、`negative` |
| `platform_stats` | 平台统计表 | `platform`、`topic_count`、`comment_count`、`hot_sum` |

## 六、后端接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/overview` | 看板统计概览（话题数、评论数、累计热度、负面预警） |
| GET | `/api/topics` | 话题列表（支持关键词/平台/趋势筛选 + 分页） |
| GET | `/api/topics/:id` | 话题详情（含评论、关键词、趋势） |
| GET | `/api/comments` | 评论列表 |
| GET | `/api/sentiment-trends` | 情感趋势（按天聚合） |
| GET | `/api/keywords` | 关键词及权重 |
| GET | `/api/platform-stats` | 平台维度统计 |
| GET | `/api/health` | 健康检查 |

## 七、本地运行

### 1. 环境要求

- Node.js 18+
- MySQL 8.0

### 2. 初始化数据库

启动 MySQL 后，创建数据库并导入表结构与示例数据：

```sql
CREATE DATABASE IF NOT EXISTS social_opinion
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

> 数据库连接配置位于 `server/index.js` 顶部（默认 `root` / `123456`，请按本机实际情况修改）。

### 3. 安装依赖并启动

```bash
npm install
npm start     # 同时启动后端(3001) 与前端(5173)
```

也可分别启动：

```bash
npm run server   # 仅后端 http://localhost:3001
npm run dev      # 仅前端 http://localhost:5173
```

浏览器访问 `http://localhost:5173`。

### 4. 生产构建

```bash
npm run build     # 产物输出到 dist/
npm run preview   # 本地预览构建产物
```

## 八、实现要点

1. **组件化图表封装**：`EChart.vue` 统一处理 ECharts 实例初始化、`resize` 自适应与 `onUnmounted` 销毁，其余图表组件只需传入 `option`，避免重复代码与内存泄漏。
2. **请求层统一封装**：Axios 使用相对路径 `baseURL: '/api'`，由 Vite 代理转发到后端，规避浏览器私有网络访问（PNA）策略限制；响应拦截器统一提示错误。
3. **状态集中管理**：Pinia store 统一维护话题、趋势、关键词、平台等数据，页面切换复用缓存，减少重复请求。
4. **响应式适配**：Element Plus 栅格 + 媒体查询，兼容桌面 / 平板 / 移动端布局；图表随容器宽度自适应。
5. **后端连接池**：`mysql2` 连接池复用连接，所有查询使用参数化 SQL，避免 SQL 注入。

## 九、版本更新记录

- **v1.0.0** 完成看板、话题列表、话题详情、深度分析、平台对比五大模块与 8 个后端接口
- 修复局域网 IP 访问时接口被 PNA 策略拦截的问题（改为相对路径 + Vite 代理）
- 新增 `npm start` 一键启动脚本，补充项目截图与文档

## 十、GitHub 仓库

仓库地址：<https://github.com/muhy520/social-opinion-dashboard>

### 仓库首页

![GitHub 仓库首页](screenshots/github-repo.png)

### 仓库文件列表

![GitHub 仓库文件列表](screenshots/github-files.png)

### 提交记录

项目按功能模块分阶段提交，持续迭代更新。

![GitHub 提交记录](screenshots/github-commits.png)