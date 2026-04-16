#!/usr/bin/env node
/**
 * CLI: 周报生成器
 */

const fs = require('fs');
const path = require('path');
const Workstation = require('../core/workstation');

async function main() {
  const workstation = new Workstation();
  const report = await workstation.getWorkloadReport('7d');
  const date = new Date().toISOString().split('T')[0];

  const content = `# 周报 ${date}

## 团队概况
- 平均饱和度: ${report.summary.averageSaturation}%
- 过载成员: ${report.summary.overloadCount} 人
- 状态: ${report.summary.status === 'warning' ? '需要关注' : report.summary.status}

## 成员详情
${report.team.map(member =>
    `- ${member.name}: ${member.saturation}% (${member.level})`
  ).join('\n')}
`;

  const reportsDir = path.join(__dirname, '../../reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const outputPath = path.join(reportsDir, `weekly-${date}.md`);
  fs.writeFileSync(outputPath, content, 'utf8');

  console.log(`✅ 周报已生成: ${outputPath}`);
}

main().catch(err => {
  console.error('❌ 生成周报失败:', err.message);
  process.exit(1);
});
