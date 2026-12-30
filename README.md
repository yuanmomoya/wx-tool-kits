# 全能工具箱

日常要用的小工具，这里基本齐了。微信小程序，本地处理图片和视频，不上传业务服务器。

<p align="center">
  <img src="images/0-logo.jpg" width="240" alt="微信小程序码" />
</p>
<p align="center"><b>微信扫一扫，即可打开小程序</b></p>

## 亮点

- **本地处理**：证件排版、图片压缩、长图拼接、改尺寸、加水印、隐私清理、拼豆、视频压缩均在设备本地完成，结果直接保存到相册。
- **隐私优先**：证件排版不上传业务服务器；选图会临时走微信云内容安全检测，检测后立即删除。
- **工具齐全**：涵盖图片视频、财务社保、日常计算、生活健康、休闲娱乐、民生服务 6 大分类，共 31 项工具与服务入口，支持名称与用途搜索。
- **清晰顺手**：首页提供精选轮播、可自定义编辑的常用工具 8 宫格与分类入口；工具页按分类统一主题色与三步式交互流程，配合新手指南开箱即用。

## 界面预览

新版首页采用更清爽的卡片式布局：顶部搜索直达全部工具，中部展示五项精选工具轮播与可自由编辑的常用工具 8 宫格，下方按 6 大分类快速直达，底部附带新手指南。

<p align="center">
  <img src="images/1.png" width="280" alt="首页：搜索、精选轮播、常用工具与分类入口" />
  <img src="images/2.png" width="280" alt="首页：证件排版轮播、常用工具与新手指南" />
</p>

## 部分工具

**证件材料复印排版**：身份证正反面或通用材料一键排成竖版/横版 A4（200 DPI），导出本地 JPG 或单页 PDF，可选用途水印。

**图片压缩**：采用「选图片 → 调参数 → 看结果」三步式引导，支持按清晰度或目标文件大小压缩，可选保持原格式或转为 JPG / PNG，支持比例缩放与自定义像素。

<p align="center">
  <img src="images/3.png" width="280" alt="证件材料复印排版" />
  <img src="images/4.png" width="280" alt="图片压缩三步引导流程" />
</p>

## 工具目录

按 6 大分类浏览或一键筛选，也可直接搜索工具名称、分类或使用场景；编辑模式下可自由增删首页常用工具。

<p align="center">
  <img src="images/5.png" width="220" alt="全部工具：分类筛选与图片视频工具" />
  <img src="images/8.png" width="220" alt="全部工具：二维码、拼豆、视频压缩与财务社保" />
  <img src="images/7.png" width="220" alt="全部工具：日常计算与生活健康" />
  <img src="images/6.png" width="220" alt="全部工具：休闲娱乐、民生服务与使用指南" />
</p>

| 分类 | 工具 |
| --- | --- |
| 图片视频（10） | 图片压缩、证件材料复印排版、图片改尺寸、长图拼接、图片加水印、照片隐私清理、九宫格切图、二维码生成、拼豆、视频压缩 |
| 财务社保（6） | 房贷计算器、工资计算器、养老金估算器、退休年龄计算器、复利 / 定投计算器、餐饮投资计算器 |
| 日常计算（5） | 比价计算器、单位换算、日期间隔计算器、商品保质期计算器、校准尺子 |
| 生活健康（3） | 盆底肌训练、BMI 计算、基础代谢率 |
| 休闲娱乐（4） | 亲戚关系计算器、选择困难助手、打牌记账、星座计算器 |
| 民生服务（3） | 电子社保卡、12333、国家政务服务平台（小程序跳转） |
| 使用指南（1） | 新手指南 |

## 技术栈

- [Taro 4](https://taro.jd.com/) + React + TypeScript
- 微信小程序 Skyline 渲染、Glass-easel 组件框架
- 微信云开发：图片内容安全检测（检测后立即删除）
- 主包仅保留入口页，工具页按分包按需加载

## 目录结构

```text
tool-kits/
├── cloudfunctions/              # 微信云函数
│   └── imageSecurityCheck/      # 图片内容安全检测（检测后立即删除）
├── config/                      # Taro 编译配置（dev / prod）
├── images/                      # README 用小程序码与运行截图
├── scripts/                     # 环境同步、分包体积检查、工具图标生成
├── src/
│   ├── app.ts                   # 应用入口
│   ├── app.config.ts            # 页面与分包配置
│   ├── assets/                  # 静态资源（工具图标、分类图标、场景插画等）
│   ├── components/              # 全局组件
│   │   ├── NavigationBar/
│   │   ├── PrivacyAuthorization/
│   │   ├── ToolIntroCard/       # 分类主题引导头图卡片
│   │   └── Toolkit/             # 页面容器与通用操作栏
│   ├── config/                  # 云函数名等（云环境 ID 来自 .env）
│   ├── pages/                   # 主包：首页、搜索/全部工具、占位页
│   ├── packages/
│   │   ├── document-copy/       # 证件材料复印排版分包
│   │   └── tools/               # 其余工具分包（含 MediaResultActions、ToolForm 等）
│   ├── services/                # 内容安全检测、本地压缩
│   ├── styles/                  # 全局样式 token、分类主题与表单样式
│   ├── test/                    # 覆盖率与目录测试
│   └── utils/                   # 工具目录、常用快捷入口、选图、导航等
├── types/                       # 全局 TypeScript 声明
├── .env.example                 # 环境变量示例（复制为 .env 后填写）
├── babel.config.js
├── package.json
├── project.config.json          # 微信开发者工具项目配置
├── tsconfig.json
├── vitest.config.mts
└── README.md
```

构建产物在 `dist/`，不纳入版本库；微信开发者工具打开本目录，`miniprogramRoot` 指向 `dist/`。

## 开发

先复制环境变量示例，填入自己的微信小程序 AppID 和云开发环境 ID：

```bash
cp .env.example .env   # Windows：copy .env.example .env
```

`.env` 说明：

- `TARO_APP_ID`：微信小程序 AppID，构建时写入微信开发者工具配置
- `TARO_APP_CLOUD_ENV_ID`：微信云开发环境 ID，用于图片内容安全检测

**不要提交 `.env`。** 该文件已加入 `.gitignore`，仓库只保留 `.env.example`。

```bash
nvm use   # Node 22
pnpm install
pnpm typecheck
pnpm build:weapp
pnpm dev:weapp
```

部署图片内容安全云函数（macOS 示例，`--env` 填 `.env` 里的 `TARO_APP_CLOUD_ENV_ID`）：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli cloud functions deploy \
  --env <TARO_APP_CLOUD_ENV_ID> \
  --names imageSecurityCheck \
  --remote-npm-install \
  --project "$PWD"
```

微信开发者工具打开本目录（`miniprogramRoot` → `dist/`），开启 Skyline 渲染调试。

首次导入开发者工具前必须先执行 `pnpm build:weapp`。如果开发者工具在 `dist/app.json` 生成前已经打开并提示文件不存在，构建完成后选择「项目 → 重新打开此项目」；普通「编译」可能仍会保留旧的启动错误。

项目启用了 `__usePrivacyCheck__`。发布前需在微信公众平台的隐私保护指引中声明实际使用的图片、视频选择与相册保存能力。图片会临时上传到微信云环境执行内容安全检测，检测后立即删除；图片加工和视频处理仍在本地完成，结果仅提供保存到相册。

## 社区

感谢 [LINUX DO](https://linux.do/) 开源社区提供交流与分享平台。

## 公众号

<p align="center">
  <img src="images/wx-logo.png" width="360" alt="程序员小袁微信公众号" />
</p>
<p align="center"><b>微信扫描上方二维码，关注公众号 程序员小袁</b></p>
<p align="center">编程干货 · 开发笔记 · AI 工具</p>
