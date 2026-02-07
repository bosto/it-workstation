# IT Workstation - 智能工作站

为 IT 从业者和团队管理者打造的本地工作枢纽，集成 GitHub、Jira、Confluence、Figma 等工具。

## 🚀 核心功能

### 1. 团队工作饱和度监控
- 自动同步 GitHub commits、PRs、Issues
- Jira 任务完成度追踪
- 可视化工作负载热力图
- 饱和度预警系统

### 2. 需求工作量分析
- AI 驱动的需求拆解
- 工作量估算（故事点/人天）
- 风险识别与评估
- 历史数据对比分析

### 3. 技术方案设计
- 方案模板库
- 架构图生成（集成 Mermaid）
- 技术选型对比
- 自动化文档生成

### 4. 多工具集成
- **GitHub**: 代码活动、PR 状态、Issue 追踪
- **Jira**: 任务管理、Sprint 规划、工时统计
- **Confluence**: 文档同步、知识库管理
- **Figma**: 设计文件追踪、版本管理

## 📁 项目结构

```
it-workstation/
├── config/              # 配置文件
├── src/                 # 源代码
│   ├── core/            # 核心模块
│   ├── modules/         # 工具集成模块
│   ├── analytics/       # 分析引擎
│   └── web/             # Web 界面
├── templates/           # 方案模板
├── scripts/             # 自动化脚本
└── docs/                # 文档
```

## 🛠️ 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置 API 密钥
cp config/config.example.json config/config.json
# 编辑 config.json 填入你的 API 密钥

# 3. 启动工作站
npm run dev
```

## 📊 功能演示

### 工作饱和度仪表板
```bash
npm run dashboard
```

### 需求分析
```bash
npm run analyze --story="实现用户登录功能"
```

### 生成技术方案
```bash
npm run design --feature="支付系统重构"
```
