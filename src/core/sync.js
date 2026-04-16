#!/usr/bin/env node
/**
 * CLI: 数据同步入口
 */

const Workstation = require('./workstation');

async function main() {
  console.log('🔄 正在同步数据...');
  const workstation = new Workstation();
  const results = await workstation.syncAll();
  console.log('✅ 同步完成');
  console.log(JSON.stringify(results, null, 2));
}

main().catch(err => {
  console.error('❌ 同步失败:', err.message);
  process.exit(1);
});
