/**
 * 工作饱和度分析器
 * 分析团队成员工作负载，识别过载/欠载情况
 */

class WorkloadAnalyzer {
  constructor() {
    this.thresholds = {
      light: 0.6,    // 60% 以下 - 轻松
      normal: 0.8,   // 60-80% - 正常
      heavy: 1.0,    // 80-100% - 饱和
      overload: 1.2  // 100% 以上 - 过载
    };
  }

  /**
   * 分析团队整体工作饱和度
   */
  analyze(data) {
    const { github, jira, team } = data;
    const results = [];
    
    for (const member of team) {
      const githubStats = github[member.github] || { commits: 0 };
      const jiraStats = jira[member.name] || { tasksInProgress: 0, storyPoints: 0 };
      
      const saturation = this.calculateSaturation(githubStats, jiraStats);
      
      results.push({
        name: member.name,
        github: member.github,
        saturation: saturation.score,
        level: saturation.level,
        details: {
          commits: githubStats.commits,
          tasksInProgress: jiraStats.tasksInProgress,
          storyPoints: jiraStats.storyPoints,
          estimatedHours: this.estimateHours(jiraStats)
        },
        suggestions: this.getSuggestions(saturation.level)
      });
    }
    
    return {
      team: results,
      summary: this.generateSummary(results),
      timestamp: new Date()
    };
  }

  /**
   * 计算个人饱和度分数 (0-1.5)
   */
  calculateSaturation(github, jira) {
    let score = 0;
    
    // GitHub 贡献权重: 30%
    score += Math.min(github.commits / 10, 1) * 0.3;
    
    // Jira 任务权重: 40%
    score += Math.min(jira.tasksInProgress / 3, 1) * 0.4;
    
    // 故事点权重: 30%
    score += Math.min(jira.storyPoints / 13, 1) * 0.3;
    
    return {
      score: Math.round(score * 100),
      level: this.getSaturationLevel(score)
    };
  }

  getSaturationLevel(score) {
    if (score < this.thresholds.light) return 'light';
    if (score < this.thresholds.normal) return 'normal';
    if (score < this.thresholds.heavy) return 'heavy';
    if (score < this.thresholds.overload) return 'overload';
    return 'critical';
  }

  estimateHours(jiraStats) {
    // 估算工时: 每个故事点约 4-8 小时
    return jiraStats.storyPoints * 6;
  }

  getSuggestions(level) {
    const suggestions = {
      light: ['可以承担更多任务', '适合处理技术债务', '可以考虑创新项目'],
      normal: ['工作负载健康', '保持当前节奏', '注意任务质量'],
      heavy: ['任务接近饱和', '建议减少新任务分配', '关注工作质量'],
      overload: ['⚠️ 工作过载警告', '需要减少任务或延长期限', '考虑资源调配'],
      critical: ['🚨 严重过载', '立即停止分配新任务', '需要紧急干预']
    };
    return suggestions[level] || suggestions.normal;
  }

  generateSummary(results) {
    const levels = results.reduce((acc, r) => {
      acc[r.level] = (acc[r.level] || 0) + 1;
      return acc;
    }, {});
    
    const avgSaturation = results.reduce((sum, r) => sum + r.saturation, 0) / results.length;
    
    return {
      totalMembers: results.length,
      overloadCount: (levels.overload || 0) + (levels.critical || 0),
      lightCount: levels.light || 0,
      averageSaturation: Math.round(avgSaturation),
      status: avgSaturation > 80 ? 'warning' : avgSaturation > 60 ? 'normal' : 'low'
    };
  }

  /**
   * 生成工作负载热力图数据
   */
  generateHeatmap(results) {
    return results.map(r => ({
      name: r.name,
      saturation: r.saturation,
      color: this.getHeatmapColor(r.saturation)
    }));
  }

  getHeatmapColor(saturation) {
    if (saturation < 40) return '#4CAF50'; // 绿色
    if (saturation < 60) return '#8BC34A'; // 浅绿
    if (saturation < 80) return '#FFC107'; // 黄色
    if (saturation < 100) return '#FF9800'; // 橙色
    return '#F44336'; // 红色
  }
}

module.exports = WorkloadAnalyzer;
