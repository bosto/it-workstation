/**
 * GitHub 集成模块
 * 追踪代码活动、PR状态、Issue管理
 */

const { Octokit } = require('@octokit/rest');
const simpleGit = require('simple-git');

class GitHubModule {
  constructor(config) {
    this.octokit = new Octokit({ auth: config.token });
    this.org = config.org;
    this.repos = config.repos;
  }

  /**
   * 同步仓库活动
   */
  async sync() {
    const activities = [];
    
    for (const repo of this.repos) {
      const [commits, prs, issues] = await Promise.all([
        this.getCommits(repo),
        this.getPullRequests(repo),
        this.getIssues(repo)
      ]);
      
      activities.push({
        repo,
        commits: commits.length,
        prs: prs.length,
        issues: issues.length,
        timestamp: new Date()
      });
    }
    
    return activities;
  }

  /**
   * 获取团队成员的提交活动
   */
  async getTeamActivity(timeRange = '7d') {
    const since = this.getSinceDate(timeRange);
    const activities = {};
    
    for (const repo of this.repos) {
      const commits = await this.octokit.rest.repos.listCommits({
        owner: this.org,
        repo,
        since: since.toISOString(),
        per_page: 100
      });
      
      commits.data.forEach(commit => {
        const author = commit.author?.login || commit.commit.author.name;
        if (!activities[author]) {
          activities[author] = { commits: 0, additions: 0, deletions: 0 };
        }
        activities[author].commits++;
      });
    }
    
    return activities;
  }

  /**
   * 获取 PR 列表及状态
   */
  async getPullRequests(repo, state = 'all') {
    const { data } = await this.octokit.rest.pulls.list({
      owner: this.org,
      repo,
      state,
      per_page: 50
    });
    
    return data.map(pr => ({
      id: pr.number,
      title: pr.title,
      author: pr.user.login,
      state: pr.state,
      createdAt: pr.created_at,
      updatedAt: pr.updated_at,
      reviewStatus: this.getReviewStatus(pr),
      reviewTime: this.calculateReviewTime(pr)
    }));
  }

  /**
   * 获取 Issue 列表
   */
  async getIssues(repo) {
    const { data } = await this.octokit.rest.issues.listForRepo({
      owner: this.org,
      repo,
      state: 'all',
      per_page: 100
    });
    
    return data.filter(i => !i.pull_request).map(issue => ({
      id: issue.number,
      title: issue.title,
      author: issue.user.login,
      state: issue.state,
      labels: issue.labels.map(l => l.name),
      createdAt: issue.created_at,
      closedAt: issue.closed_at,
      assignee: issue.assignee?.login
    }));
  }

  getReviewStatus(pr) {
    if (!pr.requested_reviewers?.length) return 'approved';
    if (pr.state === 'closed') return 'merged';
    return 'pending';
  }

  calculateReviewTime(pr) {
    const created = new Date(pr.created_at);
    const updated = new Date(pr.updated_at);
    return (updated - created) / (1000 * 60 * 60); // hours
  }

  getSinceDate(timeRange) {
    const match = timeRange.match(/(\d+)(d|w|m)/);
    if (!match) return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const [_, num, unit] = match;
    const multipliers = { d: 1, w: 7, m: 30 };
    const days = parseInt(num) * multipliers[unit];
    
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  }
}

module.exports = GitHubModule;
