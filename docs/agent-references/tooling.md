# gz-cli 脚手架

## 定位

- 形式：NPM CLI 包。
- 包名：`gz-cli-front`。
- 用途：初始化公司前端项目，并选择对应产线模板。
- 当前仓库负责维护微前端默认项目模板，不负责实现 gz-cli 本身的命令、交互和发布流程。

## 安装

```bash
npm i -g gz-cli-front
```

具体命令、参数和版本以 gz-cli 包自身的 README 和已发布版本为准，不在项目模板中重复维护。

## 修改边界

- 调整生成项目中的依赖、目录、配置、示例或规范时，修改本模板。
- 调整 CLI 命令、模板选择、文件复制、变量替换或发布流程时，修改 gz-cli-front 仓库。
- 不在模板中复制 CLI 实现，也不根据模板现状推断尚未确认的 CLI 参数或行为。

## 统一端口与路径前缀

- 主应用部署在 `/`。子应用的资源路径由各环境文件中的 `VITE_BASENAME_PATH` 控制。
  开发和本地 Mock 使用 `/`。CLI 将项目名写入测试、生产和 Mock 构建的环境文件，
  如 `oms-web` 对应 `/oms-web/`。目录名须唯一，避开主应用路由、静态目录及网关路径。
  调整部署目录时同步修改对应环境文件、宿主入口和 Nginx，保持 `package.json.name` 作为版本标识。
- 资源交给 Vite 处理。JS 引用 public 文件时用 `import.meta.env.BASE_URL`，
  HTML 用 `%BASE_URL%`，CSS 使用相对引用。自定义构建插件也要保留前缀。
  禁止写死旧端口或站点根目录下的子应用资源。
- 独立运行和 iframe 用部署前缀作为路由 basename。Garfish 挂载优先读取
  `globalState.basename`，再回退到 `appInfo.basename` 和 `/`。主应用内部的
  `/subapp/...` 等路径不参与资源拼接。应用内跳转使用 Router，避免整页跳到站点根目录。
- 菜单 `appHost` 只填应用基址，如 `https://portal.example.com/oms-web/`，页面
  `path` 单独填 `/order/list`。iframe 拼接后应为 `/oms-web/order/list`，保留参数和
  hash。登录回跳保留所属应用路径，不修改父窗口地址。接口沿用网关，不追加项目名。
- localStorage、sessionStorage 的私有键以项目名区分。退出只移除本应用的数据，禁止
  `clear()`。Garfish 登录态继续由主应用传入。
- 将 `dist/` 内容放入 `new/oms-web/`。Nginx 将 `/oms-web` 补齐尾斜杠，
  在 `location ^~ /oms-web/` 下设置 root 到 `new`，深链使用
  `try_files $uri $uri/ /oms-web/index.html;`。主应用内部路由仍回退到主应用入口。
- 构建后执行 `node scripts/check-build.mjs`。联调检查独立访问、深链刷新、菜单嵌入、
  切换标签、登录退出和过期跳转。核对 JS、CSS、图标、字体与 `/oms-web/version.json`
  的路径和响应类型，排除返回 HTML 的假成功。主应用自己的版本文件仍在 `/version.json`。

## 模板调整验证

修改脚手架模板后，至少核对：

1. 模板变量能够被正确替换，不在生成项目中残留占位符。
2. 生成项目能够安装依赖并正常启动。
3. 与改动相关的 Lint、类型检查、测试和生产构建通过。
4. README、`AGENTS.md`、规范索引和实际代码保持一致。

涉及 CLI 生成流程的改动还必须使用 gz-cli 实际创建一个临时项目验证，不能只在模板仓库内
运行检查。
