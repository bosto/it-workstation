# 🚀 IT Workstation - 项目概览

## 项目简介

这是一个为 **IT 从业者和团队管理者** 打造的本地智能工作站，集成了 GitHub、Jira、Confluence、Figma 等常用工具，提供：

- 📊 **团队工作饱和度监控** - 自动追踪代码提交、任务完成情况
- 📋 **需求工作量分析** - AI 驱动的需求拆解和工时估算  
- 🎨 **技术方案设计** - 自动生成架构图和方案文档

## 📁 项目结构

```
it-workstation/
├── 📄 README.md                 # 项目说明
├── 📦 package.json              # 依赖配置
├── 🐳 Dockerfile                # 容器化配置
├── ⚙️  config/
│   └── config.example.json      # 配置模板
├── 📁 src/
│   ├── 📄 index.js              # CLI 入口
│   ├── 🧠 core/
│   │   ├── workstation.js       # 核心工作流引擎
│   │   └── designer.js          # 技术方案设计器
│   ├── 🔌 modules/
│   │   ├── github.js            # GitHub 集成
│   │   └── jira.js              # Jira 集成
│   ├── 📊 analytics/
│   │   ├── workload.js          # 工作饱和度分析
│   │   └── story-analyzer.js    # 需求分析引擎
│   └── 🌐 web/
│       ├── server.js            # Web 服务器
│       └── views/
│           └── dashboard.html   # 仪表板界面
├── 📋 templates/                # 方案模板
│   ├── microservice.md
│   ├── api-design.md
│   └── database.md
└── 🔧 install.sh                # 安装脚本
```

## 🎯 核心功能

### 1. 工作饱和度监控
```bash
# 查看团队工作负载
npm run workload

# 查看 14 天数据
npm run workload -- 14d
```

**功能亮点：**
- 自动同步 GitHub commits、PRs
- 追踪 Jira 任务状态
- 可视化饱和度热力图
- 自动识别过载成员

### 2. 需求工作量分析
```bash
# 分析需求
npm run analyze -- "实现用户登录功能"
```

**输出示例：**
```
预估故事点: 8
预计工时: 32-64 小时
置信度: 85%

任务拆解:
1. 设计登录页面 UI (frontend) - 8h
2. 实现登录 API (backend) - 12h
3. 集成认证服务 (backend) - 8h
4. 编写单元测试 (test) - 6h
5. 安全审计 (security) - 4h

风险评估:
- [中风险] 安全敏感，需要安全审计

💡 建议:
• 建议拆分为更小的任务
```

### 3. 技术方案设计
```bash
# 创建技术方案
npm run design -- "支付系统重构"
```

**自动生成：**
- 架构设计文档
- Mermaid 架构图
- 技术选型建议
- 实施计划
- 风险评估

### 4. Web 仪表板
```bash
# 启动可视化界面
npm run dashboard
```

**访问：** http://localhost:3000

**功能：**
- 实时工作饱和度监控
- 项目健康度评分
- 需求分析工具
- 方案设计器

## 🛠️ 快速开始

### 1. 安装
```bash
cd it-workstation
./install.sh
```

### 2. 配置
```bash
cp config/config.example.json config/config.json
# 编辑 config.json 填入你的 API 密钥
```

### 3. 启动
```bash
# CLI 模式
npm run sync         # 同步数据
npm run workload     # 查看饱和度
npm run report       # 生成周报

# Web 模式
npm run dashboard    # 启动仪表板
```

## 📊 使用场景

### 场景 1: 周会前准备
```bash
npm run report
# 自动生成团队周报，包含:
# - 工作饱和度统计
# - 项目健康度
# - 风险预警
```

### 场景 2: Sprint 规划
```bash
npm run analyze -- "新功能开发"
# AI 自动拆解任务、估算工时、识别风险
```

### 场景 3: 技术评审
```bash
npm run design -- "微服务拆分方案"
# 自动生成完整技术方案文档
```

### 场景 4: 日常监控
```bash
npm run dashboard
# 可视化仪表板实时查看团队状态
```

## 🔧 技术栈

- **后端**: Node.js, Express
- **前端**: HTML5, CSS3, JavaScript
- **数据存储**: SQLite (本地)
- **图表**: Mermaid (架构图)
- **API**: GitHub API, Jira API, Confluence API, Figma API

## 🔐 安全说明

- 所有 API 密钥存储在本地 `config/config.json`
- 不会上传数据到任何第三方服务
- 纯本地运行，保护团队隐私

## 📝 待扩展功能

- [ ] Confluence 文档同步
- [ ] Figma 设计文件追踪
- [ ] Slack/飞书机器人通知
- [ ] 邮件周报自动发送
- [ ] 多团队管理
- [ ] 历史数据趋势分析

## 🤝 贡献

欢迎提交 Issue 和 PR！
