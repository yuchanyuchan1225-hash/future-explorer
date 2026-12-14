# 未来志 | Future Explorer

![Future Explorer - Product Showcase](docs/screenshots/product-showcase.png)

*基于内部 Beta 界面制作的脱敏产品展示示意图。*


**中文** | [ENGLISH](README.en.md) | [日本語](README.ja.md)

### 升学与职业信息平台

> 择校一驿，择业一程，合而观之方成全图

## 开发初衷

「未来志」最初是为了我的侄女而开发的一款小程序。

一路走来，她习惯了以优异的成绩面对一个相对明确的评价体系。然而，走出校园之后，无论是面对AI带来的时代变化，还是进入职场与社会，她终将踏入一个由形形色色的人所构成的环境。

而人，恰恰是其中最大的变数。

如何在这样的环境中客观地认识自己，理解社会的运行方式，判断自己的能力、兴趣与现实条件，是比取得高分更复杂，也更长久的课题。

放在未来三十年、四十年的人生尺度中，中考与高考究竟意味着什么？学校、专业与职业之间，又有着怎样的联系？

我们希望通过整理这些信息，帮助她拨开一些迷雾，看清选择背后的机会、限制与代价。

我们不期待她的人生始终走在直路上，也不认为弯路必然意味着失败。比起替她选出一条所谓正确的道路，我们更希望她能够在充分了解现实之后，按照自己的意愿作出选择，并坦然承担选择带来的结果。

说得直白一点，就是看清现实，自主选择，愿赌服输。

没有人能够替另一个人走完人生。

「未来志」想做的，只是让她在迈向社会的第一步时，手中多一份可以参考的地图。

## 项目介绍

未来志通过连接学校、专业、职业与企业的信息，帮助学生和家长更加全面地理解升学与职业选择。

以某市为起点，持续整理高校历史录取数据、就业去向及招聘市场薪资信息。

平台提供信息查询与参考，不提供个性化志愿填报推荐。

## 开发进度

| 项目 | 当前状态 |
|---|---|
| 微信小程序 | V1.0.1 Beta |
| CMS | V0.4 |
| 开发阶段 | 内部测试 |
| 初期覆盖 | 某市9所高校 |
| 数据库 | 19张关系表 |
| 专业目录 | 883条记录 |
| 内部数据库快照 | 3,331条记录 |

就业及薪资实际数据仍在整理中。

## 核心功能

- 关键词及历史录取分数范围搜索
- 学校、专业、职业、企业信息浏览
- 历史录取分数及排名范围可视化
- 就业行业、企业及城市分布图表
- 校招与社招薪资区间展示
- 本地收藏
- CMS数据管理、审核及操作日志

## 技术架构

| 层级 | 技术 |
|---|---|
| 前端 | WeChat Mini Program / JavaScript / WXML / WXSS |
| 后端 | Node.js / Tencent CloudBase |
| 数据库 | PostgreSQL 17 |
| CMS | HTML / CSS / JavaScript |
| 数据可视化 | Canvas 2D |
| 身份认证 | CloudBase Authentication |
| 数据工程 | SQL / Python / JSON / CSV |
| 开发环境 | VS Code / Git / AI-assisted Development |

## 开发范围

通过AI辅助开发，完成产品规划、需求定义、信息架构、数据库建模、前后端开发、CMS设计、数据可视化、数据导入及备份迁移流程建设。

## 数据原则

尊重事实，重视来源，不预设答案。

历史录取数据仅供参考，招聘市场薪资不代表个人未来收入。

## 仓库结构

- miniprogram/ — 微信小程序前端
- cms/ — 浏览器管理系统
- cloudfunctions/ — 服务端业务逻辑
- database/ — PostgreSQL数据库结构
- sample-data/ — 模拟演示数据
- docs/ — 技术文档

## 关于公开版本

本仓库为技术作品集版本，不包含生产环境密钥、真实业务数据、用户身份信息及环境专属配置。

独立部署前需要重新配置并进行功能验证。

## 技术文档

- [System Architecture](docs/architecture.md)
- [Database Architecture & ER Diagram](docs/database.md)
- [Data Dictionary](docs/data-dictionary.md)
- [Security & Data Governance](docs/security.md)
- [Deployment Guide](docs/deployment.md)
- [Data Engineering Pipeline](docs/data-pipeline.md)
