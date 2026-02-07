/**
 * 需求分析与工作量估算
 * AI 驱动的需求拆解和风险评估
 */

class StoryAnalyzer {
  constructor(openAIKey) {
    this.openAIKey = openAIKey;
  }

  /**
   * 分析需求并估算工作量
   */
  async analyze(story) {
    const analysis = {
      title: story.title,
      description: story.description,
      breakdown: await this.breakdownStory(story),
      estimation: await this.estimateEffort(story),
      risks: this.identifyRisks(story),
      dependencies: this.identifyDependencies(story),
      suggestions: []
    };
    
    analysis.suggestions = this.generateSuggestions(analysis);
    
    return analysis;
  }

  /**
   * 拆解需求为子任务
   */
  async breakdownStory(story) {
    // 使用模板方法拆解常见需求类型
    const templates = {
      '用户登录': [
        { task: '设计登录页面 UI', type: 'frontend', hours: 8 },
        { task: '实现登录 API', type: 'backend', hours: 12 },
        { task: '集成认证服务', type: 'backend', hours: 8 },
        { task: '编写单元测试', type: 'test', hours: 6 },
        { task: '安全审计', type: 'security', hours: 4 }
      ],
      '支付集成': [
        { task: '调研支付网关', type: 'research', hours: 8 },
        { task: '设计支付流程', type: 'design', hours: 12 },
        { task: '实现支付接口', type: 'backend', hours: 16 },
        { task: '回调处理逻辑', type: 'backend', hours: 8 },
        { task: '对账系统', type: 'backend', hours: 12 },
        { task: '集成测试', type: 'test', hours: 10 }
      ],
      '数据导出': [
        { task: '设计导出格式', type: 'design', hours: 4 },
        { task: '实现导出 API', type: 'backend', hours: 8 },
        { task: '前端导出按钮', type: 'frontend', hours: 4 },
        { task: '性能优化', type: 'optimize', hours: 6 }
      ]
    };
    
    // 匹配模板或智能拆解
    const template = this.matchTemplate(story.title, templates);
    if (template) return template;
    
    // 通用拆解逻辑
    return this.genericBreakdown(story);
  }

  /**
   * 估算工作量（故事点）
   */
  async estimateEffort(story) {
    const factors = {
      complexity: this.assessComplexity(story),
      uncertainty: this.assessUncertainty(story),
      dependencies: this.assessDependencies(story)
    };
    
    // 计算基础故事点
    let storyPoints = 3; // 默认值
    
    if (factors.complexity === 'high') storyPoints += 5;
    else if (factors.complexity === 'medium') storyPoints += 2;
    
    if (factors.uncertainty === 'high') storyPoints += 3;
    else if (factors.uncertainty === 'medium') storyPoints += 1;
    
    if (factors.dependencies === 'many') storyPoints += 2;
    
    // 转换为小时估算 (1 SP ≈ 4-8 小时)
    const hours = {
      min: storyPoints * 4,
      max: storyPoints * 8,
      expected: storyPoints * 6
    };
    
    return {
      storyPoints,
      hours,
      factors,
      confidence: this.calculateConfidence(factors)
    };
  }

  /**
   * 识别风险
   */
  identifyRisks(story) {
    const risks = [];
    const text = `${story.title} ${story.description || ''}`.toLowerCase();
    
    const riskPatterns = [
      { pattern: /支付|payment|billing/i, risk: '高风险', desc: '涉及资金，需要严格测试' },
      { pattern: /权限|auth|permission/i, risk: '中风险', desc: '安全敏感，需要安全审计' },
      { pattern: /数据库|database|迁移/i, risk: '高风险', desc: '数据迁移风险，需要备份方案' },
      { pattern: /第三方|api|集成/i, risk: '中风险', desc: '外部依赖，存在不确定性' },
      { pattern: /实时|websocket|socket/i, risk: '中风险', desc: '性能要求高，需要优化' }
    ];
    
    riskPatterns.forEach(({ pattern, risk, desc }) => {
      if (pattern.test(text)) {
        risks.push({ level: risk, description: desc });
      }
    });
    
    return risks.length > 0 ? risks : [{ level: '低风险', description: '常规开发任务' }];
  }

  /**
   * 识别依赖关系
   */
  identifyDependencies(story) {
    const text = `${story.title} ${story.description || ''}`.toLowerCase();
    const deps = [];
    
    const depPatterns = [
      { pattern: /登录|login|auth/i, dep: '用户认证服务' },
      { pattern: /支付|payment/i, dep: '支付网关' },
      { pattern: /通知|notification|邮件/i, dep: '消息服务' },
      { pattern: /数据库|database/i, dep: '数据库设计' },
      { pattern: /缓存|cache|redis/i, dep: '缓存服务' }
    ];
    
    depPatterns.forEach(({ pattern, dep }) => {
      if (pattern.test(text)) deps.push(dep);
    });
    
    return deps;
  }

  matchTemplate(title, templates) {
    for (const [key, tasks] of Object.entries(templates)) {
      if (title.toLowerCase().includes(key)) return tasks;
    }
    return null;
  }

  genericBreakdown(story) {
    return [
      { task: '需求分析', type: 'analysis', hours: 4 },
      { task: '技术设计', type: 'design', hours: 8 },
      { task: '后端开发', type: 'backend', hours: 16 },
      { task: '前端开发', type: 'frontend', hours: 12 },
      { task: '测试验证', type: 'test', hours: 8 },
      { task: 'Code Review', type: 'review', hours: 4 }
    ];
  }

  assessComplexity(story) {
    const text = story.title + (story.description || '');
    if (/重构|架构|核心/i.test(text)) return 'high';
    if (/集成|第三方|多系统/i.test(text)) return 'medium';
    return 'low';
  }

  assessUncertainty(story) {
    const text = story.title + (story.description || '');
    if (/调研|新技术|未确定/i.test(text)) return 'high';
    if (/优化|改进|升级/i.test(text)) return 'medium';
    return 'low';
  }

  assessDependencies(story) {
    const deps = this.identifyDependencies(story);
    return deps.length > 2 ? 'many' : deps.length > 0 ? 'few' : 'none';
  }

  calculateConfidence(factors) {
    let score = 100;
    if (factors.uncertainty === 'high') score -= 30;
    if (factors.uncertainty === 'medium') score -= 15;
    if (factors.dependencies === 'many') score -= 20;
    return Math.max(0, score);
  }

  generateSuggestions(analysis) {
    const suggestions = [];
    
    if (analysis.estimation.storyPoints > 8) {
      suggestions.push('建议拆分为更小的任务');
    }
    
    if (analysis.risks.some(r => r.level === '高风险')) {
      suggestions.push('需要进行技术方案评审');
    }
    
    if (analysis.dependencies.length > 0) {
      suggestions.push(`先完成依赖项: ${analysis.dependencies.join(', ')}`);
    }
    
    return suggestions;
  }
}

module.exports = StoryAnalyzer;
