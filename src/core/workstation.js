/**
 * 核心工作流引擎
 * 协调各个模块，提供统一接口
 */

const GitHubModule = require('../modules/github');
const JiraModule = require('../modules/jira');
const ConfluenceModule = require('../modules/confluence');
const FigmaModule = require('../modules/figma');
const WorkloadAnalyzer = require('../analytics/workload');
const config = require('../../config/config.json');

class Workstation {
  constructor() {
    this.github = new GitHubModule({ ...config.github, team: config.team?.members || [] });
    this.jira = new JiraModule({ ...config.jira, team: config.team?.members || [] });
    this.confluence = new ConfluenceModule(config.confluence);
    this.figma = new FigmaModule(config.figma);
    this.workload = new WorkloadAnalyzer();
  }

  /**
   * 同步所有数据源
   */
  async syncAll() {
    console.log('🔄 开始同步数据...');
    
    const results = await Promise.allSettled([
      this.github.sync(),
      this.jira.sync(),
      this.confluence.sync(),
      this.figma.sync()
    ]);
    
    return {
      github: results[0],
      jira: results[1],
      confluence: results[2],
      figma: results[3]
    };
  }

  /**
   * 获取团队工作饱和度报告
   */
  async getWorkloadReport(timeRange = '7d') {
    const [githubActivity, jiraActivity] = await Promise.all([
      this.github.getTeamActivity(timeRange),
      this.jira.getTeamActivity(timeRange)
    ]);
    
    return this.workload.analyze({
      github: githubActivity,
      jira: jiraActivity,
      team: config.team.members
    });
  }

  /**
   * 获取项目健康度评分
   */
  async getProjectHealth(projectKey) {
    const [issues, prs, docs] = await Promise.all([
      this.jira.getProjectIssues(projectKey),
      this.github.getProjectPRs(projectKey),
      this.confluence.getProjectDocs(projectKey)
    ]);
    
    return {
      score: this.calculateHealthScore(issues, prs, docs),
      issues: {
        total: issues.length,
        blocked: issues.filter(i => i.status === 'Blocked').length,
        inProgress: issues.filter(i => i.status === 'In Progress').length
      },
      prs: {
        open: prs.filter(p => p.state === 'open').length,
        reviewPending: prs.filter(p => p.reviewStatus === 'pending').length
      },
      documentation: {
        coverage: docs.coverage,
        lastUpdated: docs.lastUpdated
      }
    };
  }

  calculateHealthScore(issues, prs, docs) {
    const blockedRatio = issues.filter(i => i.status === 'Blocked').length / issues.length;
    const prReviewTime = prs.reduce((sum, p) => sum + (p.reviewTime || 0), 0) / prs.length;
    
    let score = 100;
    score -= blockedRatio * 30;
    score -= Math.min(prReviewTime / 24, 20);
    
    return Math.max(0, Math.round(score));
  }
}

module.exports = Workstation;
