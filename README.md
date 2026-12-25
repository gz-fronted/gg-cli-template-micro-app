# 微应用代码模板

基于 React 19、TypeScript 5、Vite 8 和 Garfish 的业务微应用模板，可独立运行，也可作为 Garfish 子应用加载。

## 创建同类项目

使用 `gz-cli-front@1.1.0` 或更高版本执行 `gz-cli init demo-app`，选择 `micro-app`。
内外网均从本机 npm 源获取 `gz-cli-template-micro-app`。如需复现指定版本，可加
`--template-version 1.0.0`。模板更新只影响新建项目。

## 技术栈

- React 19
- React Router 7
- TypeScript 5
- Vite 8
- Garfish
- Zustand 5
- `@gz-fronted/gz-pc`
- MSW 2
- Less 4
- `gz-ui-web` / Ant Design 6
- AG Grid React Enterprise
- ECharts
- Vitest / Testing Library

## 工程能力

- ESLint、Stylelint、Prettier 代码质量检查
- 初始化时使用项目名称作为组件样式前缀和稳定的 `cssVarScope`
- 内置 GZ UI 四主题初始化、本地开发主题切换和业务 CSS Token Variables
- 内置 gzFetch 主题感知的统一错误反馈和全局单例 401 登录失效弹窗
- commitlint 提交信息校验
- Husky、lint-staged 提交前增量检查
- development、test、mock、production 多环境构建
- 声明式 Mock mode，未匹配请求自动放行真实接口
- React Compiler
- 稳定共享依赖运行时、按次创建的页面入口和构建产物分析
- 独立运行与 Garfish 子应用运行

## 快速开始

模板仓库不提交包管理器 Lock 文件；初始化项目安装依赖时，由用户选择的 npm、pnpm 或
yarn 自动生成对应 Lock 文件。

```bash
npm install
npm run dev
```

开发服务默认地址：

```text
http://localhost:3001
```

由于 `@garfish/bridge-react-v18` 尚未声明支持 React 19，项目通过 `.npmrc` 中的以下配置兼容安装：

```ini
legacy-peer-deps=true
```

该配置只解决 npm peer dependency 安装冲突，不代表 Garfish bridge 已正式支持 React 19，升级相关依赖时仍需验证子应用挂载、更新和卸载行为。

## 常用命令

```bash
# 开发
npm run dev

# 带本地 Framework 壳子的开发
npm run dev:host

# Mock 开发
npm run mock

# Mock + 本地 Framework
npm run mock:host

# 构建
npm run build:mock
npm run build:test
npm run build:prod

# 测试
npm run test
npm run test:ui
npm run test:coverage

# 代码检查
npm run lint
npm run lint:style
npm run format:check

# 自动修复
npm run lint:style:fix
npm run format

# 构建产物分析
npm run analyze

# 本地预览构建产物
npm run preview
```

构建分析分别输出页面入口的 `dist/stats.html` 和共享依赖的
`dist/shared-runtime-stats.html`。

## 提交规范

提交信息遵循 Conventional Commits：

```text
feat(scope): 增加功能
fix(scope): 修复问题
docs: 更新文档
refactor: 重构代码
```

Husky 会在提交过程中执行：

- `pre-commit`：使用 lint-staged 检查并格式化暂存文件。
- `commit-msg`：使用 commitlint 校验提交信息。

`.husky/_` 是 Husky 自动生成并忽略的运行目录，仓库只需要维护 `.husky/pre-commit` 和 `.husky/commit-msg`。

## 环境变量

公共默认值位于 `.env`，各环境文件只覆盖存在差异的值。

| 变量                 | 用途                              |
| -------------------- | --------------------------------- |
| `VITE_ENV`           | 当前业务环境标识                  |
| `VITE_APP_TITLE`     | 应用标题                          |
| `VITE_BASENAME_PATH` | 资源和独立路由的基础路径          |
| `VITE_API_BASE_URL`  | 后端 API 基础地址或代理前缀       |
| `VITE_USE_MOCK`      | 严格等于 `true` 时启用声明式 Mock |

环境文件：

| 文件               | 对应命令                             |
| ------------------ | ------------------------------------ |
| `.env.development` | `npm run dev`                        |
| `.env.mock`        | `npm run mock` / `npm run mock:host` |
| `.env.mock-build`  | `npm run build:mock`                 |
| `.env.test`        | `npm run build:test`                 |
| `.env.production`  | `npm run build:prod`                 |

示例：

```dotenv
VITE_API_BASE_URL=/api
```

### 统一端口部署

Vite 使用当前环境文件的 `VITE_BASENAME_PATH`。本地开发和 Mock 使用 `/`，访问
`http://localhost:3001/`。CLI 在测试、生产和 Mock 构建环境中写入 `/{{ projectName }}/`。
如需更换部署目录，修改相应环境变量并保留首尾斜杠。版本检测仍使用 `package.json.name`。
预览默认读取生产配置。其他环境可执行 `npm run preview -- --mode test` 或
`npm run preview -- --mode mock-build`，确保与实际构建一致。

1. 执行 `npm run build` 和 `node scripts/check-build.mjs`，将 `dist/` 的内容整体部署到
   `new/{{ projectName }}/`，包括 `version.json`。深链回退到 `/{{ projectName }}/index.html`。
2. 主模板的 `VITE_MICRO_APP_REACT_ENTRY` 填 `/{{ projectName }}/`。使用平台菜单时，
   `appHost` 填统一入口加项目目录，如 `https://portal.example.com/{{ projectName }}/`，
   `path` 单独填页面路由。
3. 验证独立访问、深链刷新和主应用菜单挂载。详见[部署规范](docs/agent-references/tooling.md#统一端口与路径前缀)。

### gzFetch 与 Mock

- API 函数从 `@gz-fronted/gz-pc/fetch` 导入 `gzFetch`。
- React 组件从 `@gz-fronted/gz-pc/hooks` 导入 `useRequest`。
- 模板在启动阶段默认开启统一 401 处理，并在主题根节点内挂载
  `GzFetchFeedbackProvider`；业务页面不需要重复展示错误或挂载弹窗。
- 401 确认后默认前往主应用的统一登录页 `/login`。仅在本地独立开发模式（`import.meta.env.DEV` 且非 Garfish 挂载）自动注册开发登录页 `/dev-login` 并将 401 `loginUrl` 指向 `/dev-login`；Garfish 挂载和所有构建产物不包含该页面。若项目生产环境需要自建登录页，
  在 `src/bootstrap/configure-request.ts` 按部署前缀配置 `loginUrl` 或接入宿主的 `onUnauthorized`。
- `npm run dev` 不加载 Mock；`npm run mock` 和 `npm run mock:host` 在应用渲染前启动 Worker。
- Mock Key 使用 `/pathname.method`，默认 `status` 为 `200`、`mockTime` 为 `500`。
- 未匹配 Mock 的请求放行到真实接口。
- Mock Runtime 的 Store 与 Zustand 无关，只用于模拟接口连续状态。

完整规范见：

- [gz-fetch.md](./docs/agent-references/gz-fetch.md)
- [mock.md](./docs/agent-references/mock.md)
- [mock-runtime.md](./docs/agent-references/mock-runtime.md)（仅维护 Runtime 时读取）

## 目录结构

以下为当前模板实际提供的主要目录：

```text
src/
├── api/                       # API 请求函数
├── assets/                    # 图片等静态资源
├── bootstrap/                 # 请求与 Mock 启动配置
├── config/                    # 应用级通用默认配置
├── components/                # 跨页面公共组件
│   ├── AppThemeProvider/      # 主题 Provider 和本地开发切换器
│   ├── Chart/
│   ├── ErrorBoundary/
│   └── RouteLoading/
├── framework/                 # 仅本地按需启用的 Framework 壳子
├── hooks/                     # 全局复用 Hooks
├── layouts/                   # 页面布局
├── mock/                      # 通用 Mock Runtime
├── pages/                     # 路由页面
│   └── home/
├── router/                    # React Router 路由配置
├── store/                     # Zustand 全局状态
├── main.tsx                   # 独立应用和 Garfish 子应用入口
├── setupTests.ts              # Vitest 测试初始化
├── style.less                 # 全局样式和主题变量
└── vite-env.d.ts              # Vite 环境变量和全局类型
```

根目录 `mock/` 存放声明式业务 Mock 配置；模板示例不接入 Home，且默认不会启用。

后续新增 `hooks/`、`types/` 等目录时，应遵循 `docs/agent-references/project-structure.md`。

## 微应用运行方式

### 独立运行

当 `window.__GARFISH__` 不存在时，路由 basename 使用 `import.meta.env.BASE_URL`。
独立运行从 localStorage 读取 `{{ projectName }}.token` 和 `{{ projectName }}.theme-mode`。
接入独立登录时，写入和退出清理需使用同一组项目级键，不读取同源其他应用的通用 `token`。

本地独立开发时（`npm run dev` / `npm run dev:host` / `npm run mock` / `npm run mock:host`）可访问
`/dev-login` 获取开发 Token，接口为 `POST /gztech/oauth2/token`（Vite 开发代理默认转发至
`http://172.16.31.163:8500`，可通过 `VITE_DEV_AUTH_PROXY_TARGET` 覆盖）。该路由与资源仅在本地
开发模式启用，Garfish 嵌入和所有构建产物均不打包。

执行 `npm run dev:host` 或 `npm run mock:host` 时，会在同一个 Vite Server 和 React Root 中按需加载
本地 Framework，为原有业务 Router 增加 Header、可收起 Sidebar 和主题入口。其中
`npm run mock:host` 还会通过 `.env.mock` 启用 Mock Worker。`npm run dev`、`npm run mock`、Garfish
provider 和 production build 不启用 Framework。Sidebar 直接从现有 routes 递归生成，不维护第二份菜单配置。

业务页根节点默认不加外层间距。本地 Framework 在内容区提供四周 `8px` 间距，顶层无壳独立运行时
由 BasicLayout 补齐。通过 Garfish 或 iframe 嵌入时，请在宿主内容区统一提供这层间距。

### 主题切换器与颜色变量

`AppThemeProvider` 在独立运行和 Garfish 模式下都会调用 `applyDesignTokenCssVariables`，将业务变量
写入 `document.documentElement`。主题切换器仅允许在本地 Vite 开发服务中展示，生产构建始终
隐藏；开发环境满足以下任一条件时展示：

- localStorage 中的 `{{ projectName }}.showThemeSwitcher` 严格等于 `1`。
- 当前链接查询参数包含 `themeSwitcher=1`。

本地启用后刷新页面：

```js
localStorage.setItem('{{ projectName }}.showThemeSwitcher', '1');
location.reload();
```

也可以直接通过链接临时启用，不写入本地缓存：

```text
http://localhost:3001/?themeSwitcher=1
```

切换器支持 `gold-dark`、`gold-light` 两套主题。

业务 Less/CSS 的文字、背景、边框、阴影和交互状态颜色必须使用 `--gz-*` 语义变量，
不得写死 Hex、RGB、RGBA、HSL 或颜色关键字。例如 `--gz-color-bg-layout`、`--gz-color-text`。
完整变量应以 [GZ UI Tokens 表](https://gz-ui-cyan.vercel.app/tokens) 为准；接入方法参考
[主题与 Design Token](https://gz-ui-cyan.vercel.app/training/04-theme-and-tokens)，表格主题变量参考
[AG Grid Table Tokens](https://gz-ui-cyan.vercel.app/tokens/ag-grid-table)。

### Garfish 子应用

当应用由 Garfish 加载时，入口导出包含清理逻辑的异步 `provider`，内部使用 `@garfish/bridge-react-v18`。
主应用可通过 `props.globalState` 传递用户、Token、路由 basename、主题等全局状态。
路由优先读取 `globalState.basename`，兼容 bridge 的 `appInfo.basename`。
主题优先读取 `appInfo.props.themeMode`，兼容读取 `appInfo.props.globalState.themeMode`；非法值回退到
`gold-dark`。子应用监听主应用广播的 `g-theme-change` 事件，并在主题变化时更新 Store 和 `--gz-*`
变量；卸载时会恢复主应用原有变量。gzFetch 始终只从 Store 读取 Token。

生产构建使用 `scripts/micro-app-runtime.ts`：React、UI 库及 Axios 等依赖通过稳定哈希 URL
共享；React、AntD、ECharts 的库级分包规则在 `vite.config.ts` 的 `sharedChunks` 中维护，
JS/CSS 等资源继续按类型分类输出。页面源码、Store、请求配置和 bridge 随每次加载独立创建。
生产页面入口仍为单个 IIFE，业务动态导入会内联；库级分包由共享 ESM 层负责。
关闭时卸载 React、销毁 Router、
取消在途请求并清空会话状态；Mock 启用时同时停止 Worker。不要只复制 `src/`，构建脚本及
`vite.config.ts` 必须一起保留。

发布时完整部署同一次构建的 `dist/`，包含 `index.html`、页面脚本、共享运行时和样式。
共享运行时按“同一构建、同一浏览器文档”复用；原生 ESM 不支持主动逐模块卸载，在同一文档
加载多个构建版本仍会保留多份运行时。

生产构建后可执行 `node scripts/check-build.mjs`，校验入口、共享运行时、样式产物及版本信息。

模板已接入资源更新提醒。部署时一起发布完整的构建目录（含根目录的 `version.json`）。用户打开子应用后，支持版本检测的主应用会在资源更新时提示刷新；相同资源重复构建不会触发提醒。

修改微应用入口后，应同时验证：

- 独立运行可以正常渲染。
- Garfish 可以正常挂载子应用。
- 主应用传入的 basename 能正确控制路由。
- 子应用切换后没有遗留监听器、样式或全局状态。

## 项目 Rules

仓库根目录的 `AGENTS.md` 是规范入口。执行任务时：

1. 先阅读 `docs/agent-references/index.md`。
2. 根据任务类型只读取直接相关的规范。
3. 规范未覆盖的内容以现有实现和需求为准。
4. 完成开发后执行与改动相关的 lint、类型检查、测试或构建。

任务加载路由只在 `docs/agent-references/index.md` 中维护，README 不重复列出，避免规范更新后
出现多份清单不一致。

## 开发约定

- 默认使用 `gz-ui-web`，缺少所需组件时再使用 Ant Design。
- 业务表格默认使用 AG Grid React Enterprise。
- 页面私有组件、Hooks 和状态遵循就近原则。
- 跨页面共享状态放入 `src/store`。
- API 请求统一通过 `@gz-fronted/gz-pc/fetch`，组件请求状态使用
  `@gz-fronted/gz-pc/hooks`。
- 提供接口文档后，默认同步生成声明式 Mock；只有业务语义无法确认时才询问。
- 避免使用 `any` 规避类型问题。
