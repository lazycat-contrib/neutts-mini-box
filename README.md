# NeuTTS Mini Box · 懒猫微服

[上游项目](https://github.com/ca-x/neutts-mini-box) · [下载 LPK](https://github.com/lazycat-contrib/neutts-mini-box/releases) · [懒猫官方商店](https://appstore.lazycat.cloud/app/community.lazycat.app.neuttsminibox)

## 使用

- 需要 x86-64（AVX2、FMA、F16C）和懒猫系统 1.6.3 或更高。以管理员身份从启动器打开，无需填写 API Key。懒猫网关使用当前用户身份为同源请求鉴权，不暴露端口。网页 API 样例针对独立部署；外部调用请使用[上游服务器或 Docker](https://github.com/ca-x/neutts-mini-box#openai-格式接口)。
- 在语音合成页选 `wei` 朗读中文或 `amelia` 朗读英语。试听后可将 WAV 保存到本地或网盘。
- 需要自定义音色时，在制作音色页命名、选择语言、填写朗读原文并允许麦克风，安静地读 5 秒。录音发送到自己的微服，持久化音色编码和原文，不保存原始录音。请仅使用本人或明确授权的声音。
- 主模型、解码器与 Voice Encoder 随镜像提供。需要修复或下载日语词典时选择 ModelScope。每个用户的模型和音色分别保存在 `/lzcapp/var/studio` 下的实例目录中。请停用应用后备份；不要删除应用数据。

## 界面预览

桌面和手机浏览器中的同一套 Web 工作室。点击图片查看原图。

| 平台 | 合成与播放 | 制作音色（深色） | 模型校验 |
|---|---|---|---|
| 电脑 | [![电脑 · 语音合成](screenshots/pc-speech.png)](screenshots/pc-speech.png) | [![电脑 · 制作音色](screenshots/pc-studio.png)](screenshots/pc-studio.png) | [![电脑 · 模型管理](screenshots/pc-models.png)](screenshots/pc-models.png) |
| 手机 | [![手机 · 语音合成](screenshots/mobile-speech.png)](screenshots/mobile-speech.png) | [![手机 · 制作音色](screenshots/mobile-studio.png)](screenshots/mobile-studio.png) | [![手机 · 模型管理](screenshots/mobile-models.png)](screenshots/mobile-models.png) |

## 打包与授权

- 桌面和手机截图分别来自同一版本 Web 界面的 1440×810 与 414×896 浏览器视口。商店上传时统一裁剪为 16:9，`screenshots/store` 中的手机图只在两侧及上下补齐画布以保留完整原图。
- `content/www` 对应上游同版本 `web/index.html`、`web/app.js`。由懒猫提供页面以接入[网盘选择器](https://developer.lazycat.cloud/lazycat-injects/lzc-file-chooser-inject.js)，推理由同版本 Docker 服务执行。使用 `embed:studio` 将整个 amd64 镜像嵌入 LPK，无需安装时再访问 GHCR。更新时同步 Web、`package.yml` 以及 `Dockerfile` 的版本标签和平台镜像摘要。构建依赖 Docker Buildx。
- 仅 `v*` 标签触发 LazyCat LPK 工作流。使用同一 LPK 发布 GitHub Release、喵喵商店并提交官方审核。发布需要组织提供 `LZC_API_TOKEN`、`APPSTORE_URL`、`APPSTORE_TOKEN` 和可选的 `PRIVATE_STORE_GROUP_CODES`。
- 上游代码 MIT；懒猫选择器保留原许可。模型、音色与运行时遵循 [NeuTTS Open License 1.1 及第三方声明](https://github.com/ca-x/neutts-mini-box/tree/main/licenses)，不适用 MIT；商业使用须注意年收入门槛及输出用途限制。
