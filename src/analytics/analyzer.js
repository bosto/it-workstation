#!/usr/bin/env node
/**
 * CLI: 需求分析入口
 */

const StoryAnalyzer = require('./story-analyzer');
const config = require('../../config/config.json');

async function main() {
  const storyTitle = process.argv.slice(2).join(' ');
  if (!storyTitle) {
    console.log('❌ 请提供需求标题，例如: npm run analyze -- "实现用户登录功能"');
    process.exit(1);
  }

  const analyzer = new StoryAnalyzer(config.openai?.apiKey);
  const analysis = await analyzer.analyze({ title: storyTitle, description: '' });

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
    console.log(`- [${risk.level}] ${risk.description}`);
  });
}

main().catch(err => {
  console.error('❌ 分析失败:', err.message);
  process.exit(1);
});
