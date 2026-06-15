# 语音工坊 (VoiceForge)

基于浏览器原生 Web Speech API 的文本转语音工具，无需后端服务，开箱即用。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![React](https://img.shields.io/badge/React-18.0-blue)
![Vite](https://img.shields.io/badge/Vite-6.0-purple)

## ✨ 功能特性

- ️ **浏览器原生 TTS** - 基于 Web Speech API，无需第三方服务
-  **多语言支持** - 自动加载浏览器所有可用语音
- ⚡ **实时预览** - 即时播放文本内容
- ️ **丰富控制** - 语速、音调、音量精细调节
- ️ **延迟控制** - 句间延迟和起始延迟设置
-  **循环播放** - 支持自动循环朗读
- 📁 **文件上传** - 支持 .txt 文件导入
-  **MP3 导出** - 录制并转换为 MP3 格式下载
-  **自动保存** - 所有设置自动保存到本地存储
- 📱 **响应式设计** - 完美适配桌面和移动端

## ️ 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 6
- **样式方案**: Tailwind CSS
- **状态管理**: Zustand
- **图标库**: Lucide React
- **音频处理**: lamejs (WebM → MP3)
- **音频录制**: MediaRecorder API

## 📦 安装

```bash
# 克隆仓库
git clone https://github.com/sunnyyyyyyyyyyyyyyyyyyyyyyyyyy/Web-Speech.git

# 进入项目目录
cd Web-Speech

# 安装依赖
npm install
```

##  使用

### 开发模式

```bash
npm run dev
```

启动开发服务器，访问 http://localhost:5173

### 生产构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录，可直接部署到任何静态网站托管服务。

### 预览生产构建

```bash
npm run preview
```

访问 http://localhost:4173 预览生产版本。

##  使用说明

1. **输入文本**
   - 直接在文本框中输入
   - 或点击上传按钮导入 .txt 文件

2. **选择语音**
   - 从下拉菜单选择可用的语音
   - 语音按语言分组显示

3. **调节参数**
   - 语速：0.5x ~ 2.0x
   - 音调：0 ~ 2.0
   - 音量：0% ~ 100%
   - 句间延迟：0 ~ 5 秒
   - 起始延迟：0 ~ 10 秒

4. **播放控制**
   - 点击「预览播放」开始朗读
   - 点击「停止」中断播放
   - 开启「循环播放」自动重复

5. **生成 MP3**
   - 点击「生成 MP3」
   - 在弹出的屏幕共享窗口中选择「此标签页」
   - 勾选「分享标签页音频」
   - 等待播放完成，自动下载 MP3 文件

## 📁 项目结构

```
Web-Speech/
├── src/
│   ├── components/          # React 组件
│   │   ├── ActionButtons.tsx    # 播放控制按钮
│   │   ├── ControlPanel.tsx     # 参数控制面板
│   │   ├── TextInput.tsx        # 文本输入组件
│   │   └── Toast.tsx            # 消息提示组件
│   ├── services/            # 服务层
│   │   ├── recorder.ts          # 音频录制服务
│   │   └── tts.ts               # TTS 语音合成服务
│   ├── store/               # 状态管理
│   │   └── useAppStore.ts       # Zustand 状态存储
│   ├── utils/               # 工具函数
│   │   └── download.ts          # 下载和格式转换
│   ├── types/               # TypeScript 类型
│   │   └── lamejs.d.ts          # lamejs 类型声明
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # 应用入口
│   └── index.css            # 全局样式
├── public/                  # 静态资源
├── index.html               # HTML 入口
├── package.json             # 项目配置
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 配置
├── tailwind.config.js       # Tailwind 配置
└── README.md                # 项目文档
```

## 🔧 配置说明

### 语音设置

所有语音设置会自动保存到浏览器 `localStorage`，刷新页面后保持上次的选择。

存储键：`voiceforge_settings`

存储内容：
- `selectedVoice`: 选中的语音名称
- `rate`: 语速
- `pitch`: 音调
- `volume`: 音量
- `loop`: 是否循环播放
- `sentenceDelay`: 句间延迟
- `startDelay`: 起始延迟

### 浏览器兼容性

- ✅ Chrome/Edge (推荐)
- ✅ Safari
- ✅ Firefox
- ⚠️ 部分浏览器可能不支持 MediaRecorder 的某些 MIME 类型

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

[MIT License](LICENSE)

##  致谢

- [Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API)
- [lamejs](https://github.com/zhuker/lamejs) - MP3 编码库
- [Lucide](https://lucide.dev/) - 图标库

---

Made with ❤️ by VoiceForge Team
