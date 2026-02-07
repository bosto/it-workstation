#!/usr/bin/env node

/**
 * IT Workstation - 入口文件
 * 命令行界面和主程序
 */

const Workstation = require('./core/workstation');
const StoryAnalyzer = require('./analytics/story-analyzer');
const Designer = require('./core/designer');
const WebServer = require('./web/server');
const config = require('../config/config.json');

class CLI {
  constructor() {
    this.workstation = new Workstation();
    this.analyzer = new StoryAnalyzer(config.openai?.apiKey);
    this.designer = new Designer();
  }

  async showHelp() {
    console.log(`
🚀 IT Workstation - 智能工作站

用法:
  node index.js [命令] [选项]

命令:
  dashboard          启动 Web 仪表板
  sync               同步所有数据源
  workload [range]   查看团队工作饱和度 (默认 7d)
  health [project]   查看项目健康度
  analyze [story]    分析需求工作量
  design [feature]   创建技术方案
  report             生成周报

示例:
  node index.js dashboard
  node index.js workload 14d
  node index.js analyze "实现用户登录功能"
  node index.js design "支付系统重构"
    `);
  }

  async startDashboard() {
    console.log('🚀 启动 IT Workstation 仪表板...');
    const server = new WebServer(3000);
    server.start();
  }

  async syncData() {
    console.log('🔄 正在同步数据...');
    const results = await this.workstation.syncAll();
    console.log('✅ 同步完成');
    console.log(results);
  }

  async showWorkload(range = '7d') {
    console.log(`📊 分析 ${range} 工作饱和度...`);
    const report = await this.workstation.getWorkloadReport(range);
    
    console.log('\n=== 团队工作饱和度报告 ===\n');
    console.log(`平均饱和度: ${report.summary.averageSaturation}%`);
    console.log(`状态: ${report.summary.status}\n`);
    
    console.log('成员详情:');
    report.team.forEach(member => {
      const icon = member.level === 'overload' ? '🔴' : 
                   member.level === 'heavy' ? '🟠' : 
                   member.level === 'normal' ? '🟢' : '🔵';
      console.log(`${icon} ${member.name}: ${member.saturation}% (${member.level})`);
      console.log(`   任务数: ${member.details.tasksInProgress}, 故事点: ${member.details.storyPoints}`);
    });
  }

  async showHealth(project) {
    if (!project) {
      console.log('❌ 请指定项目 Key，例如: PROJ');
      return;
    }
    
    console.log(`🏥 检查项目 ${project} 健康度...`);
    const health = await this.workstation.getProjectHealth(project);
    
    console.log(`\n健康度评分: ${health.score}/100`);
    console.log(`Issues: ${health.issues.total} (阻塞: ${health.issues.blocked})`);
    console.log(`PRs: 待审 ${health.prs.reviewPending}`);
  }

  async analyzeStory(storyTitle) {
    if (!storyTitle) {
      console.log('❌ 请提供需求标题');
      return;
    }
    
    console.log(`🔍 分析需求: ${storyTitle}`);
    const analysis = await this.analyzer.analyze({
      title: storyTitle,
      description: ''
    });
    
    console.log('\n=== 需求分析结果 ===\n');
    console.log(`预估故事点: ${analysis.estimation.storyPoints}`);
    console.log(`预计工时: ${analysis.estimation.hours.min}-${analysis.estimation.hours.max} 小时`);
    console.log(`置信度: ${analysis.estimation.confidence}%\n`);
    
    console.log('任务拆解:');
    analysis.breakdown.forEach((task, i) => {
      console.log(`${i + 1}. ${task.task} (${task.type}) - ${task.hours}h`);
    });
    
    console.log('\n风险评估:');
    analysis.risks.forEach(risk => {
      console.log(`- [${risk.level}] ${risk.desc}`);
    });
    
    if (analysis.suggestions.length > 0) {
      console.log('\n💡 建议:');
      analysis.suggestions.forEach(s => console.log(`  • ${s}`));
    }
  }

  async createDesign(feature) {
    if (!feature) {
      console.log('❌ 请提供功能名称');
      return;
    }
    
    console.log(`🎨 创建技术方案: ${feature}`);
    const design = await this.designer.createDesign(feature, { type: 'standard' });
    
    console.log('\n=== 技术方案概览 ===\n');
    console.log(`架构模式: ${design.architecture.pattern}`);
    console.log(`建议技术栈:`);
    console.log(`  前端: ${design.techStack.frontend?.join(', ')}`);
    console.log(`  后端: ${design.techStack.backend?.join(', ')}`);
    
    console.log('\n实施阶段:');
    design.implementation.phases.forEach(phase => {
      console.log(`  • ${phase.phase} (${phase.duration})`);
    });
    
    console.log(`\n预计工期: ${design.timeline.total}`);
    
    // 导出文档
    const outputPath = `./docs/${feature.replace(/\s+/g, '_')}_design.md`;
    this.designer.exportToMarkdown(design, outputPath);
    console.log(`\n✅ 方案已导出: ${outputPath}`);
  }

  async generateReport() {
    console.log('📄 生成周报...');
    const report = await this.workstation.getWorkloadReport('7d');
    
    const date = new Date().toISOString().split('T')[0];
    console.log(`\n=== 周报 ${date} ===\n`);
    console.log('团队概况:');
    console.log(`- 平均饱和度: ${report.summary.averageSaturation}%`);
    console.log(`- 过载成员: ${report.summary.overloadCount} 人`);
    console.log(`- 状态: ${report.summary.status === 'warning' ? '⚠️ 需要关注' : '✅ 正常'}`);
  }
}

// 主程序
async function main() {
  const cli = new CLI();
  const command = process.argv[2];
  const arg = process.argv[3];

  switch (command) {
    case 'dashboard':
      await cli.startDashboard();
      break;
    case 'sync':
      await cli.syncData();
      break;
    case 'workload':
      await cli.showWorkload(arg);
      break;
    case 'health':
      await cli.showHealth(arg);
      break;
    case 'analyze':
      await cli.analyzeStory(arg || process.argv.slice(3).join(' '));
      break;
    case 'design':
      await cli.createDesign(arg || process.argv.slice(3).join(' '));
      break;
    case 'report':
      await cli.generateReport();
      break;
    default:
      await cli.showHelp();
  }
}

main().catch(console.error);
