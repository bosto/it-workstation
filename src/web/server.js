/**
 * Web 服务器
 * 提供仪表板界面和API接口
 */

const express = require('express');
const path = require('path');
const Workstation = require('../core/workstation');
const StoryAnalyzer = require('../analytics/story-analyzer');
const Designer = require('../core/designer');
const LLMClient = require('../llm/client');
const config = require('../../config/config.json');

class WebServer {
  constructor(port = 3000) {
    this.app = express();
    this.port = port;
    this.workstation = new Workstation();
    this.analyzer = new StoryAnalyzer();
    this.designer = new Designer();
    this.llm = new LLMClient(config.llm || { apiKey: config.openai?.apiKey });
    
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, 'views')));
    this.app.set('view engine', 'ejs');
    this.app.set('views', path.join(__dirname, 'views'));
  }

  setupRoutes() {
    // 仪表板首页
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
    });

    // 技术方案页面
    this.app.get('/design', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'design.html'));
    });

    // 工作负载页面
    this.app.get('/workload', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'workload.html'));
    });

    // 需求分析页面
    this.app.get('/analyze', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'analyze.html'));
    });

    // 需求列表页面
    this.app.get('/stories', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'stories.html'));
    });

    // 方案模板页面
    this.app.get('/templates', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'templates.html'));
    });

    // 设置页面
    this.app.get('/settings', (req, res) => {
      res.sendFile(path.join(__dirname, 'views', 'settings.html'));
    });

    // API: 获取工作饱和度数据
    this.app.get('/api/workload', async (req, res) => {
      try {
        const report = await this.workstation.getWorkloadReport(req.query.range || '7d');
        res.json({ success: true, data: report });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 获取项目健康度
    this.app.get('/api/health/:project', async (req, res) => {
      try {
        const health = await this.workstation.getProjectHealth(req.params.project);
        res.json({ success: true, data: health });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 分析需求
    this.app.post('/api/analyze', async (req, res) => {
      try {
        const analysis = await this.analyzer.analyze(req.body);
        res.json({ success: true, data: analysis });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 创建技术方案
    this.app.post('/api/design', async (req, res) => {
      try {
        const design = await this.designer.createDesign(req.body.feature, req.body.options);
        res.json({ success: true, data: design });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 导出方案文档
    this.app.post('/api/design/export', async (req, res) => {
      try {
        const design = await this.designer.createDesign(req.body.feature, req.body.options);
        const outputPath = path.join(__dirname, '../../docs', `${req.body.feature.replace(/\s+/g, '_')}_design.md`);
        this.designer.exportToMarkdown(design, outputPath);
        res.json({ success: true, file: outputPath });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 同步所有数据
    this.app.post('/api/sync', async (req, res) => {
      try {
        const results = await this.workstation.syncAll();
        res.json({ success: true, data: results });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 刷新数据
    this.app.get('/api/refresh', async (req, res) => {
      try {
        await this.workstation.syncAll();
        res.json({ success: true, message: '数据已刷新' });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // API: 集成状态
    this.app.get('/api/integrations', (req, res) => {
      const integrations = {
        github: Boolean(config.github?.token && config.github?.org),
        jira: Boolean(config.jira?.token && config.jira?.host && config.jira?.username),
        confluence: Boolean(config.confluence?.token && config.confluence?.host),
        figma: Boolean(config.figma?.token),
        openai: Boolean(config.openai?.apiKey),
        llm: Boolean((config.llm?.apiKey) || (config.openai?.apiKey))
      };
      res.json({ success: true, data: integrations });
    });

    // API: LLM 状态
    this.app.get('/api/llm/status', (req, res) => {
      res.json({ success: true, data: this.llm.status() });
    });

    // API: LLM Chat (OpenAI-compatible)
    this.app.post('/api/llm/chat', async (req, res) => {
      try {
        const { messages, model, temperature, maxTokens } = req.body || {};
        if (!Array.isArray(messages) || messages.length === 0) {
          return res.status(400).json({ success: false, error: 'messages 不能为空' });
        }
        const result = await this.llm.chat({ messages, model, temperature, maxTokens });
        res.json({ success: true, data: result });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });
  }

  start() {
    this.app.listen(this.port, () => {
      console.log(`🚀 IT Workstation 运行在 http://localhost:${this.port}`);
    });
  }
}

// 如果直接运行此文件
if (require.main === module) {
  const server = new WebServer();
  server.start();
}

module.exports = WebServer;
