/**
 * Jira 集成模块
 * 任务管理、Sprint追踪、工时统计
 */

const axios = require('axios');

class JiraModule {
  constructor(config) {
    this.baseURL = config?.host;
    this.auth = config?.username && config?.token
      ? Buffer.from(`${config.username}:${config.token}`).toString('base64')
      : null;
    this.project = config?.project;
    this.team = config?.team || [];
    this.isConfigured = Boolean(this.baseURL && this.auth);
  }

  /**
   * 同步 Jira 数据
   */
  async sync() {
    const [issues, sprints] = await Promise.all([
      this.getAllIssues(),
      this.getActiveSprints()
    ]);

    return {
      issues,
      sprints,
      timestamp: new Date()
    };
  }

  /**
   * 获取团队活动统计
   */
  async getTeamActivity(timeRange = '7d') {
    const issues = await this.getIssuesUpdatedSince(timeRange);
    const activity = {};
    
    issues.forEach(issue => {
      const assignee = issue.fields.assignee?.displayName || 'Unassigned';
      if (!activity[assignee]) {
        activity[assignee] = {
          tasksCompleted: 0,
          tasksInProgress: 0,
          storyPoints: 0,
          timeSpent: 0
        };
      }
      
      if (issue.fields.status.name === 'Done') {
        activity[assignee].tasksCompleted++;
      } else if (issue.fields.status.name === 'In Progress') {
        activity[assignee].tasksInProgress++;
      }
      
      activity[assignee].storyPoints += issue.fields.customfield_10016 || 0;
      activity[assignee].timeSpent += issue.fields.timespent || 0;
    });
    
    return activity;
  }

  /**
   * 获取项目所有 Issues
   */
  async getProjectIssues(projectKey = this.project) {
    const jql = `project = ${projectKey} ORDER BY updated DESC`;
    return this.searchIssues(jql);
  }

  /**
   * 获取 Sprint 统计
   */
  async getSprintStats(sprintId) {
    const issues = await this.getSprintIssues(sprintId);
    
    return {
      total: issues.length,
      completed: issues.filter(i => i.fields.status.name === 'Done').length,
      inProgress: issues.filter(i => i.fields.status.name === 'In Progress').length,
      todo: issues.filter(i => i.fields.status.name === 'To Do').length,
      storyPoints: {
        total: this.sumStoryPoints(issues),
        completed: this.sumStoryPoints(issues.filter(i => i.fields.status.name === 'Done'))
      },
      health: this.calculateSprintHealth(issues)
    };
  }

  /**
   * 获取工作饱和度热力图数据
   */
  async getWorkloadHeatmap() {
    const issues = await this.getAllIssues();
    const heatmap = {};
    
    // 按人员和状态统计
    issues.forEach(issue => {
      const assignee = issue.fields.assignee?.displayName || 'Unassigned';
      const status = issue.fields.status.name;
      
      if (!heatmap[assignee]) {
        heatmap[assignee] = { todo: 0, inProgress: 0, review: 0, blocked: 0 };
      }
      
      if (status === 'To Do') heatmap[assignee].todo++;
      else if (status === 'In Progress') heatmap[assignee].inProgress++;
      else if (status === 'In Review') heatmap[assignee].review++;
      else if (status === 'Blocked') heatmap[assignee].blocked++;
    });
    
    return heatmap;
  }

  async getAllIssues() {
    if (!this.isConfigured) {
      return this.getMockIssues();
    }

    const projectKey = this.project || '';
    const jql = projectKey ? `project = ${projectKey} ORDER BY updated DESC` : 'ORDER BY updated DESC';
    return this.searchIssues(jql, 200);
  }

  async getActiveSprints() {
    if (!this.isConfigured) {
      return [];
    }

    // Jira Agile API requires a board id; return empty if not configured.
    return [];
  }

  async getIssuesUpdatedSince(timeRange = '7d') {
    if (!this.isConfigured) {
      return this.getMockIssues();
    }

    const match = timeRange.match(/(\d+)(d|w|m)/);
    const range = match ? `${match[1]}${match[2]}` : '7d';
    const projectKey = this.project || '';
    const jql = projectKey
      ? `project = ${projectKey} AND updated >= -${range} ORDER BY updated DESC`
      : `updated >= -${range} ORDER BY updated DESC`;

    return this.searchIssues(jql, 100);
  }

  async getSprintIssues(sprintId) {
    if (!this.isConfigured) {
      return this.getMockIssues();
    }

    try {
      const response = await axios.get(
        `${this.baseURL}/rest/agile/1.0/sprint/${sprintId}/issue`,
        { headers: { Authorization: `Basic ${this.auth}` } }
      );
      return response.data.issues || [];
    } catch (error) {
      return [];
    }
  }

  async searchIssues(jql, maxResults = 100) {
    if (!this.isConfigured) {
      return this.getMockIssues();
    }

    const response = await axios.post(
      `${this.baseURL}/rest/api/2/search`,
      { jql, maxResults, fields: ['summary', 'status', 'assignee', 'customfield_10016', 'timespent', 'updated'] },
      { headers: { Authorization: `Basic ${this.auth}` } }
    );
    return response.data.issues;
  }

  sumStoryPoints(issues) {
    return issues.reduce((sum, i) => sum + (i.fields.customfield_10016 || 0), 0);
  }

  calculateSprintHealth(issues) {
    const blocked = issues.filter(i => i.fields.status.name === 'Blocked').length;
    const total = issues.length;
    return total > 0 ? Math.round((1 - blocked / total) * 100) : 100;
  }

  getMockIssues() {
    const names = this.team.length ? this.team.map(m => m.name) : ['张三', '李四', '王五'];
    return names.map((name, index) => ({
      key: `DEMO-${index + 1}`,
      fields: {
        summary: `Demo issue ${index + 1}`,
        status: { name: index % 3 === 0 ? 'Done' : index % 3 === 1 ? 'In Progress' : 'To Do' },
        assignee: { displayName: name },
        customfield_10016: 3 + index,
        timespent: 3600 * (2 + index),
        updated: new Date().toISOString()
      }
    }));
  }
}

module.exports = JiraModule;
