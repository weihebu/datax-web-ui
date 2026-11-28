# DataX Web UI

[后端项目地址](https://github.com/WeiYe-Jing/datax-web)

## 技术栈

- **框架**：Vue 3.5 (`<script setup lang="ts">`) + TypeScript 5.7
- **UI 组件库**：Element Plus + `@element-plus/icons-vue`
- **路由与状态**：Vue Router 4 + Pinia 3
- **构建与校验**：Vite 6 + Dart Sass + `vue-tsc` + ESLint 9
- **可视化与编辑器**：ECharts 6 + CodeMirror 6

## 环境要求

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发（默认监听 http://127.0.0.1:8082）
npm run dev

# 类型检查
npm run typecheck

# 代码规范与安全检查
npm run lint

# 生产环境构建
npm run build:prod

# 预发布环境构建
npm run build:stage

# 本地预览构建产物
npm run preview
```

## 接口代理配置

开发环境代理配置位于 `.env.development`（由 `vite.config.ts` 自动加载）：

```env
VITE_BASE_API='/dev-api'
VITE_API_PREFIX='/dev-api/api'
VITE_API_TARGET='http://localhost:8080/api'
VITE_PORT=8082
```

如需对接远程 `datax-web` 后端，直接修改 `VITE_API_TARGET` 即可（也可创建 `.env.development.local` 覆盖而不提交到 Git）。
