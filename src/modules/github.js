/**
 * GitHub 集成模块
 * 追踪代码活动、PR状态、Issue管理
 */

const { Octokit } = require('@octokit/rest');
const simpleGit = require('simple-git');

class GitHubModule {
  constructor(config) {
    this.octokit = config?.token ? new Octokit({ auth: config.token }) : null;
    this.org = config?.org;
    this.repos = config?.repos || [];
    this.team = config?.team || [];
    this.isConfigured = Boolean(this.octokit && this.org && this.repos.length > 0);
  }

  /**
   * 同步仓库活动
   */
  async sync() {
    if (!this.isConfigured) {
      return this.getMockSync();
    }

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
    if (!this.isConfigured) {
      return this.getMockTeamActivity();
    }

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
    if (!this.isConfigured) {
      return this.getMockPRs(repo);
    }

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
    if (!this.isConfigured) {
      return this.getMockIssues(repo);
    }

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

  async getCommits(repo) {
    if (!this.isConfigured) {
      return this.getMockCommits(repo);
    }

    const { data } = await this.octokit.rest.repos.listCommits({
      owner: this.org,
      repo,
      per_page: 50
    });

    return data.map(commit => ({
      sha: commit.sha,
      author: commit.author?.login || commit.commit.author.name,
      message: commit.commit.message,
      createdAt: commit.commit.author.date
    }));
  }

  async getProjectPRs(projectKey) {
    const repo = this.repos.includes(projectKey) ? projectKey : this.repos[0];
    if (!repo) {
      return [];
    }
    return this.getPullRequests(repo, 'all');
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

  getMockTeamActivity() {
    const activities = {};
    this.team.forEach((member, index) => {
      activities[member.github] = {
        commits: 2 + index * 2,
        additions: 120 + index * 40,
        deletions: 40 + index * 10
      };
    });
    return activities;
  }

  getMockCommits(repo) {
    return [
      {
        sha: `demo-${repo}-1`,
        author: 'demo-user',
        message: 'chore: initial commit',
        createdAt: new Date().toISOString()
      }
    ];
  }

  getMockPRs(repo) {
    return [
      {
        id: 1,
        title: `Demo PR for ${repo || 'repo'}`,
        author: 'demo-user',
        state: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reviewStatus: 'pending',
        reviewTime: 4
      }
    ];
  }

  getMockIssues(repo) {
    return [
      {
        id: 101,
        title: `Demo Issue for ${repo || 'repo'}`,
        author: 'demo-user',
        state: 'open',
        labels: ['demo'],
        createdAt: new Date().toISOString(),
        closedAt: null,
        assignee: null
      }
    ];
  }

  getMockSync() {
    return (this.repos.length ? this.repos : ['demo-repo']).map((repo, index) => ({
      repo,
      commits: 5 + index,
      prs: 2,
      issues: 3,
      timestamp: new Date()
    }));
  }
}

module.exports = GitHubModule;
