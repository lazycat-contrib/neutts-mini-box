# NeuTTS Mini Box · 懒猫微服

[上游项目](https://github.com/ca-x/neutts-mini-box) · [下载 LPK](https://github.com/lazycat-contrib/neutts-mini-box/releases) · [懒猫官方商店](https://appstore.lazycat.cloud/app/community.lazycat.app.neuttsminibox)

## 使用

- 需要 x86-64（AVX2、FMA、F16C）和懒猫系统 1.6.3 或更高。单实例运行，`public_path: ["/"]` 允许直接打开页面。安装向导默认随机生成 32 位 API Key，也可自行修改（至少 16 位）。登录懒猫后从启动器打开，语音合成、制作音色、模型管理均无需输入密钥。外部客户端使用应用域名下的 `/v1/audio/speech`、`/v1/audio/transcriptions`、`/v1/models` 和 `Authorization: Bearer <API Key>`，详见[调用示例](https://github.com/ca-x/neutts-mini-box#openai-格式接口)。
- **登录用户共享音色和模型管理权限，持有密钥的外部客户端可合成语音、转写 WAV 和列出模型**，请仅向可信用户提供。网盘保存仍需登录懒猫。
- 在语音合成页选 `wei` 朗读中文或 `amelia` 朗读英语。试听后可将 WAV 保存到本地或网盘。
- 需要自定义音色时，在制作音色页命名、选择语言、填写朗读原文并允许麦克风，安静地读 5 秒。录音发送到自己的微服，持久化音色编码和原文，不保存原始录音。请仅使用本人或明确授权的声音。
- **TinyASR 语音识别**：在模型管理中单独下载对应语言包，制作音色时可开启自动识别原文。支持断点续传。离线时将校验过的压缩包（如 `zh.tzf.gz`）放到 `/lzcapp/var/studio/models/asr/` 后点下载。外部转写支持最长 60 秒 WAV，返回 JSON 或纯文本。
- 主模型、解码器与 Voice Encoder 随镜像提供。需要修复或下载日语词典时选择 ModelScope。共享模型和音色保存在 `/lzcapp/var/studio`。请停用应用后备份；不要删除应用数据。

## 界面预览

桌面和手机浏览器中的同一套 Web 工作室。点击图片查看原图。

| 平台 | 合成与播放 | 制作音色（深色） | 模型校验 |
|---|---|---|---|
| 电脑 | [![电脑 · 语音合成](screenshots/pc-speech.png)](screenshots/pc-speech.png) | [![电脑 · 制作音色](screenshots/pc-studio.png)](screenshots/pc-studio.png) | [![电脑 · 模型管理](screenshots/pc-models.png)](screenshots/pc-models.png) |
| 手机 | [![手机 · 语音合成](screenshots/mobile-speech.png)](screenshots/mobile-speech.png) | [![手机 · 制作音色](screenshots/mobile-studio.png)](screenshots/mobile-studio.png) | [![手机 · 模型管理](screenshots/mobile-models.png)](screenshots/mobile-models.png) |

## 打包与授权

- 桌面和手机截图分别来自同一版本 Web 界面的 1440×810 与 414×896 浏览器视口。商店上传时统一裁剪为 16:9，`screenshots/store` 中的手机图只在两侧及上下补齐画布以保留完整原图。
- `content/www` 的网页鉴权适配了懒猫登录态，基于上游 v0.2.0 的 `web/index.html`、`web/app.js`。由懒猫提供页面以接入[网盘选择器](https://developer.lazycat.cloud/lazycat-injects/lzc-file-chooser-inject.js)，推理由同版本 Docker 服务执行。使用 `embed:studio` 将整个 amd64 镜像嵌入 LPK，无需安装时再访问 GHCR。更新时同步 Web、`package.yml` 以及 `Dockerfile` 的版本标签和平台镜像摘要。构建依赖 Docker Buildx。
- 仅 `v*` 标签触发 LazyCat LPK 工作流。使用同一 LPK 发布 GitHub Release、喵喵商店并提交官方审核。发布需要组织提供 `LZC_API_TOKEN`、`APPSTORE_URL`、`APPSTORE_TOKEN` 和可选的 `PRIVATE_STORE_GROUP_CODES`。
- 主程序 MIT；[独立 TinyASR 工具](https://github.com/ca-x/neutts-mini-box/tree/v0.2.0/tinyasr-cli) 为 GPL-3.0-or-later，随镜像提供源码与许可；懒猫选择器保留原许可。NeuTTS 模型、音色与运行时遵循 [NeuTTS Open License 1.1 及第三方声明](https://github.com/ca-x/neutts-mini-box/tree/main/licenses)，不适用 MIT；商业使用须注意年收入门槛及输出用途限制。
