FROM node:20-alpine

WORKDIR /app

# 仅复制依赖清单优先缓存安装层
COPY package.json package-lock.json ./
RUN npm ci

# 复制源码并构建 Vite 前端（.dockerignore 已严禁打包 .env 与 node_modules）
COPY . .
RUN npm run build && npm prune --omit=dev

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

# 所有知乎与大模型环境变量由云平台运行时注入
CMD ["npm", "start"]
