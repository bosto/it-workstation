/**
 * 技术方案设计助手
 * 自动生成技术方案文档、架构图、技术选型
 */

const fs = require('fs');
const path = require('path');
const LLMClient = require('../llm/client');
const config = require('../../config/config.json');

class Designer {
  constructor() {
    this.templatesDir = path.join(__dirname, '../../templates');
    this.llm = new LLMClient(config.llm || { apiKey: config.openai?.apiKey });
  }

  /**
   * 创建技术方案
   */
  async createDesign(feature, options = {}) {
    const useLLM = options.useLLM !== false && this.llm.status().enabled;
    if (useLLM) {
      const llmDesign = await this.generateDesignWithLLM(feature, options);
      if (llmDesign) {
        llmDesign.diagrams = this.generateDiagrams(llmDesign.architecture);
        return llmDesign;
      }
    }

    const design = {
      feature,
      overview: await this.generateOverview(feature),
      architecture: await this.generateArchitecture(feature, options.type),
      techStack: this.recommendTechStack(feature, options),
      implementation: await this.generateImplementationPlan(feature),
      risks: this.identifyRisks(feature),
      timeline: this.estimateTimeline(feature)
    };
    
    // 生成 Mermaid 架构图
    design.diagrams = this.generateDiagrams(design.architecture);
    
    return design;
  }

  async generateDesignWithLLM(feature, options = {}) {
    try {
      const prompt = [
        '请为以下功能生成技术方案，输出严格 JSON（不要代码块）。',
        '要求字段：',
        '{',
        '  "overview": { "background": string, "goals": string[], "scope": { "in": string[], "out": string[] } },',
        '  "architecture": { "pattern": string, "layers"?: { "name": string, "desc": string, "tech": string }[], "services"?: { "name": string, "desc": string, "tech": string }[], "components"?: { "name": string, "desc": string, "tech": string }[] },',
        '  "techStack": { "frontend"?: string[], "backend"?: string[], "devops"?: string[], "data"?: string[] },',
        '  "implementation": { "phases": { "phase": string, "duration": string, "tasks": string[] }[] },',
        '  "risks": { "type": string, "desc": string, "level": string }[],',
        '  "timeline": { "total": string, "milestones": { "week": number, "milestone": string }[] }',
        '}',
        `功能：${feature}`,
        `架构类型偏好：${options.type || 'standard'}`
      ].join('\n');

      const result = await this.llm.chat({
        messages: [
          { role: 'system', content: '你是资深架构师。只输出 JSON。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        maxTokens: 900
      });

      const parsed = this.safeJsonParse(result.content);
      if (!parsed) return null;

      return {
        feature,
        overview: parsed.overview || await this.generateOverview(feature),
        architecture: parsed.architecture || await this.generateArchitecture(feature, options.type),
        techStack: parsed.techStack || this.recommendTechStack(feature, options),
        implementation: parsed.implementation || await this.generateImplementationPlan(feature),
        risks: parsed.risks || this.identifyRisks(feature),
        timeline: parsed.timeline || this.estimateTimeline(feature)
      };
    } catch (error) {
      return null;
    }
  }

  safeJsonParse(text) {
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (error) {
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return null;
      try {
        return JSON.parse(match[0]);
      } catch (innerError) {
        return null;
      }
    }
  }

  /**
   * 生成方案概述
   */
  async generateOverview(feature) {
    return {
      background: `为了解决 ${feature} 相关需求...`,
      goals: [
        `实现 ${feature} 核心功能`,
        '保证系统稳定性',
        '优化用户体验'
      ],
      scope: {
        in: ['核心功能实现', '基础测试覆盖', '文档编写'],
        out: ['高级功能', '第三方集成', '性能优化']
      }
    };
  }

  /**
   * 生成架构设计
   */
  async generateArchitecture(feature, type = 'standard') {
    const architectures = {
      standard: {
        pattern: '分层架构',
        layers: [
          { name: 'Presentation', desc: '前端展示层', tech: 'React/Vue' },
          { name: 'Business', desc: '业务逻辑层', tech: 'Node.js/Java' },
          { name: 'Data', desc: '数据访问层', tech: 'PostgreSQL/Redis' }
        ]
      },
      microservices: {
        pattern: '微服务架构',
        services: [
          { name: 'API Gateway', desc: '统一入口', tech: 'Kong/Nginx' },
          { name: 'Auth Service', desc: '认证服务', tech: 'Node.js' },
          { name: 'Business Service', desc: '业务服务', tech: 'Java/Go' },
          { name: 'Data Service', desc: '数据服务', tech: 'Python' }
        ]
      },
      serverless: {
        pattern: 'Serverless',
        components: [
          { name: 'Frontend', desc: '静态网站', tech: 'S3/Netlify' },
          { name: 'Functions', desc: '云函数', tech: 'AWS Lambda/Vercel' },
          { name: 'Database', desc: '托管数据库', tech: 'DynamoDB/Fauna' }
        ]
      }
    };
    
    return architectures[type] || architectures.standard;
  }

  /**
   * 推荐技术栈
   */
  recommendTechStack(feature, options = {}) {
    const stacks = {
      web: {
        frontend: ['React', 'TypeScript', 'Tailwind CSS'],
        backend: ['Node.js', 'Express', 'PostgreSQL'],
        devops: ['Docker', 'GitHub Actions', 'AWS']
      },
      mobile: {
        frontend: ['React Native', 'TypeScript'],
        backend: ['Node.js', 'MongoDB'],
        devops: ['Fastlane', 'Firebase']
      },
      data: {
        processing: ['Python', 'Pandas', 'Apache Spark'],
        storage: ['PostgreSQL', 'ClickHouse', 'Redis'],
        visualization: ['Grafana', 'Superset']
      }
    };
    
    const type = this.detectProjectType(feature);
    return stacks[type] || stacks.web;
  }

  /**
   * 生成实施计划
   */
  async generateImplementationPlan(feature) {
    return {
      phases: [
        {
          phase: 'Phase 1: 调研与设计',
          duration: '1-2 周',
          tasks: ['需求分析', '技术调研', '方案设计']
        },
        {
          phase: 'Phase 2: 核心开发',
          duration: '2-4 周',
          tasks: ['后端 API 开发', '前端页面实现', '数据库设计']
        },
        {
          phase: 'Phase 3: 测试优化',
          duration: '1-2 周',
          tasks: ['单元测试', '集成测试', '性能优化']
        },
        {
          phase: 'Phase 4: 部署上线',
          duration: '1 周',
          tasks: ['环境配置', '上线部署', '监控配置']
        }
      ]
    };
  }

  /**
   * 生成 Mermaid 架构图
   */
  generateDiagrams(architecture) {
    const diagrams = [];
    
    // 系统架构图
    if (architecture.layers) {
      diagrams.push({
        type: 'architecture',
        title: '系统架构图',
        code: this.generateLayerDiagram(architecture.layers)
      });
    }
    
    if (architecture.services) {
      diagrams.push({
        type: 'microservices',
        title: '微服务架构图',
        code: this.generateMicroserviceDiagram(architecture.services)
      });
    }
    
    // 数据流图
    diagrams.push({
      type: 'flow',
      title: '数据流图',
      code: this.generateDataFlowDiagram()
    });
    
    return diagrams;
  }

  generateLayerDiagram(layers) {
    const layerStr = layers.map((l) => `${l.name}[${l.name}\\n${l.tech}]`).join(' --> ');
    
    return `
graph TD
    User --> ${layers[0].name}
    ${layers.map((l, i) =>
      i < layers.length - 1 ? `${l.name} --> ${layers[i + 1].name}` : ''
    ).filter(Boolean).join('\n    ')}
    ${layerStr ? `\n    %% ${layerStr}` : ''}

    style ${layers[0].name} fill:#e1f5fe
    style ${layers[layers.length - 1].name} fill:#f3e5f5
    `;
  }

  generateMicroserviceDiagram(services) {
    return `
graph TD
    Client --> Gateway[API Gateway]
    Gateway --> Auth[Auth Service]
    Gateway --> Business[Business Service]
    Gateway --> Data[Data Service]
    
    Auth --> DB1[(Auth DB)]
    Business --> DB2[(Business DB)]
    Data --> DB3[(Data DB)]
    
    style Gateway fill:#fff3e0
    style Auth fill:#e8f5e9
    style Business fill:#e3f2fd
    `;
  }

  generateDataFlowDiagram() {
    return `
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    
    U->>F: 发起请求
    F->>A: HTTP Request
    A->>D: 查询数据
    D-->>A: 返回结果
    A-->>F: JSON Response
    F-->>U: 展示数据
    `;
  }

  /**
   * 估算时间线
   */
  estimateTimeline(feature) {
    return {
      total: '5-9 周',
      milestones: [
        { week: 2, milestone: '完成设计评审' },
        { week: 6, milestone: '完成核心开发' },
        { week: 8, milestone: '完成测试' },
        { week: 9, milestone: '上线发布' }
      ]
    };
  }

  identifyRisks(feature) {
    return [
      { type: '技术风险', desc: '新技术学习成本', level: 'medium' },
      { type: '进度风险', desc: '需求变更', level: 'medium' },
      { type: '质量风险', desc: '测试覆盖不足', level: 'low' }
    ];
  }

  detectProjectType(feature) {
    const text = feature.toLowerCase();
    if (/app|移动端|ios|android/i.test(text)) return 'mobile';
    if (/数据|报表|分析|统计/i.test(text)) return 'data';
    return 'web';
  }

  /**
   * 导出方案文档
   */
  exportToMarkdown(design, outputPath) {
    const content = this.generateMarkdown(design);
    fs.writeFileSync(outputPath, content);
    return outputPath;
  }

  generateMarkdown(design) {
    return `# ${design.feature} - 技术方案

## 1. 项目概述

### 背景
${design.overview.background}

### 目标
${design.overview.goals.map(g => `- ${g}`).join('\n')}

## 2. 架构设计

### 架构模式
${design.architecture.pattern}

${design.architecture.layers ? design.architecture.layers.map(l => 
  `### ${l.name}\n- **职责**: ${l.desc}\n- **技术**: ${l.tech}`
).join('\n\n') : ''}

## 3. 技术栈

### 前端
${design.techStack.frontend?.map(t => `- ${t}`).join('\n') || '- React, TypeScript'}

### 后端
${design.techStack.backend?.map(t => `- ${t}`).join('\n') || '- Node.js, PostgreSQL'}

## 4. 架构图

${design.diagrams.map(d => `
### ${d.title}
\`\`\`mermaid
${d.code}
\`\`\`
`).join('\n')}

## 5. 实施计划

${design.implementation.phases.map(p => 
  `### ${p.phase} (${p.duration})\n${p.tasks.map(t => `- ${t}`).join('\n')}`
).join('\n\n')}

## 6. 风险评估

| 风险类型 | 描述 | 级别 |
|---------|------|------|
${design.risks.map(r => `| ${r.type} | ${r.desc} | ${r.level} |`).join('\n')}

## 7. 时间线

**总工期**: ${design.timeline.total}

| 周次 | 里程碑 |
|-----|--------|
${design.timeline.milestones.map(m => `| Week ${m.week} | ${m.milestone} |`).join('\n')}
`;
  }
}

module.exports = Designer;
