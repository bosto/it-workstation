#!/bin/bash

# IT Workstation 安装脚本

echo "🚀 IT Workstation 安装程序"
echo "=========================="

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本过低，需要 18+"
    exit 1
fi

echo "✅ Node.js 版本检查通过"

# 安装依赖
echo "📦 安装依赖..."
npm install

# 创建配置文件
echo "⚙️  创建配置文件..."
if [ ! -f config/config.json ]; then
    cp config/config.example.json config/config.json
    echo "✅ 配置文件已创建，请编辑 config/config.json 填入你的 API 密钥"
fi

# 创建目录
mkdir -p docs

echo ""
echo "✅ 安装完成！"
echo ""
echo "下一步："
echo "1. 编辑 config/config.json 配置 API 密钥"
echo "2. 运行 npm run dev 启动工作站"
echo "3. 访问 http://localhost:3000 查看仪表板"
echo ""
echo "可用命令："
echo "  npm run dashboard    # 启动 Web 仪表板"
echo "  npm run sync         # 同步数据"
echo "  npm run report       # 生成报告"
