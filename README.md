<p align="center"><img src="public/lin-ai.svg" width="88" alt="Lin AI Tools"></p>

# Lin AI Tools
📌 资源传送门：wzyp.cn/shop/linxi
🐧 交流互助基地：547602750
🎁 遇到不会操作的也可以在里面随时提问～

Lin AI Tools 用于管理 Codex 账号、用量、本地 API 服务以及 Antigravity 账号和模型供应商。浅色和深色主题都采用雾蓝与淡紫图标。可在设置中关闭商城入口。项目沿用原有许可，详见 [署名与来源](NOTICE.md) 和 [许可](LICENSE.md)。

[下载 Windows 和 macOS 安装包](https://github.com/LinXiAI-CN/Lin-AI-Tools-Releases/releases/latest) · [自动构建进度](https://github.com/LinXiAI-CN/Lin-AI-Tools-Releases/actions)

![Lin AI Tools 浅色界面](docs/install/lin-ai-light.png)

[查看深色界面](docs/install/lin-ai-dark.png)

## 本地数据与版本

Lin AI Tools 使用独立的应用标识、命令行和数据目录。正式版默认使用用户主目录下的 .lin_ai_tools 文件夹。旧版账号不会自动迁移，已有文件不会被删除。命令行程序为 linaitools-cli。

本版默认使用随附的模型目录、价格、配置和公告，官方更新使用本仓库的 [更新清单](https://github.com/LinXiAI-CN/Lin-AI-Tools-Releases/releases/latest/download/latest.json)。自行分发版本时请配置自己的签名公钥和 HTTPS 更新地址。可在编译时分别指定 LINAITOOLS_ANNOUNCEMENT_URL、LINAITOOLS_REMOTE_CONFIG_URL、LINAITOOLS_PROJECT_MODELS_URL 和 LINAITOOLS_PRICES_URL。

部分中转站使用专有的额度查询路径。构建时可设置 `LINAITOOLS_RELAY_PROFILE_NAMESPACE`，仅替换 `/api/{namespace}/token-profile` 中的单个路径段，默认值为 `lin-ai-tools`。它只接受英文字母、数字、连字符和下划线。请求使用该账号设置的服务地址，不跟随重定向。旧版专有备份、深链接及远程对端协议可能不兼容。

## 开始使用

1. 打开「Codex」，添加你有权使用的账号。查看用量后，可按项目管理会话、实例、分组、供应商和代理。
2. 如需提供本地接口，打开「Codex API 服务」，选择成员和可用模型，设置密钥并启动服务。将页面中显示的地址及密钥填入客户端。请妥善保管密钥，只向可信客户端开放访问。

3. 打开「Antigravity」管理账号和供应商。自定义供应商支持使用 API Key 查询模型，Google 登录需用户配置自己的 OAuth 客户端。详见 [Antigravity 登录说明](docs/antigravity-google-login.md)。

## 开发和发布

桌面端位于 `main` 分支。准备好 Node.js、Rust 和对应系统的 Tauri 2 构建依赖后，运行 `npm ci` 和 `npm run tauri:dev`。`npm run build` 构建前端，`npm run tauri -- build --config src-tauri/tauri.ci.conf.json` 生成本地测试安装包。

新版本需同步调整 `package.json`、锁文件、Tauri 配置和双语更新日志。运行 `npm run sync-version`，核对 `Cargo.lock` 中的 `lin-ai-tools` 版本，提交后推送同版本的 `vX.Y.Z` 标签。GitHub Actions 自动构建 Windows x64 和 macOS（Apple 芯片、Intel、通用版），生成签名、校验和及在线更新清单，核对成品后发布。发布使用 `LINAITOOLS_UPDATER_KEY` Actions 密钥；如签名密钥有密码，同时配置 `LINAITOOLS_UPDATER_PASSWORD`。请勿在仓库中存储私钥。

Windows x64 发布会复用 `main` 上的依赖缓存。Rust 依赖或构建配置变动后，`Windows release cache` 会自动检查缓存，完全匹配时跳过编译。更换工具链或缓存过期时，也可在 Actions 中选择 `main` 手动运行此工作流。它不读取签名密钥，也不发布软件。缓存缺失时，正式发布仍会正常编译和签名。

### 自动跟进上游更新

`Track upstream updates` 工作流每小时比较上游正式版与 `.github/upstream-sync.json` 记录的版本，全程使用 GitHub Actions 和 Git，不调用 AI 服务。可自动合并且通过测试的低风险样式和翻译改动会触发新版发布。功能代码、登录授权、账号数据、依赖或本项目专属商城和界面改动会创建 GitHub Issue 并提示维护者检查。当前仍未发布的上游提交会等到正式版发布后再跟进。

在手动完成上游同步时，将 `.github/upstream-sync.json` 的 `tag` 和 `commit` 更新为实际吸收的上游正式版与完整提交哈希。自动流程不覆盖已发布版本、不修改上游仓库，且保留本项目独立签名和更新渠道。

## 许可

Lin AI Tools 是独立项目，与 OpenAI 无隶属关系。
