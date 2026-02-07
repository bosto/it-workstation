FROM node:18-alpine

WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm install --production

# 复制源码
COPY . .

# 创建必要目录
RUN mkdir -p config docs

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["node", "src/index.js", "dashboard"]
