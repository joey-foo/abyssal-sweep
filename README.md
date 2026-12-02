# 深潜扫雷 · ABYSSAL SWEEP

深海声呐主题的扫雷游戏，使用 **React 19 + Vite** 构建。

## 在线地址

- CloudBase（国内直连，主用）：https://underground-pig-d0fehf78b2668aea-1548539617.tcloudbaseapp.com/
- GitHub Pages（长期备份）：https://joey-foo.github.io/abyssal-sweep/
- 源码仓库：https://github.com/joey-foo/abyssal-sweep

托管：腾讯云 CloudBase 静态网站托管（上海地域，默认二级域名，无需备案）+ GitHub Pages（构建产物发布到 `gh-pages` 分支）。

## 开发

```bash
npm install
npm run dev      # 本地开发服务器
npm run build    # 构建到 dist/
npm run preview  # 预览构建产物
```

## 部署

- **CloudBase**：`./deploy.sh`（构建后上传 `dist/`）
- **GitHub Pages**：`npm run build && npx gh-pages -d dist`（推送构建产物到 `gh-pages` 分支）

CloudBase 环境信息：

- 环境 ID：`underground-pig-d0fehf78b2668aea`
- 地域：`ap-shanghai`
- 类型：体验版，到期时间 **2027-06-02**，到期前需在腾讯云 CloudBase 控制台续期/升级，否则环境停用

## 项目结构

```
src/
├── main.jsx                 # 入口
├── App.jsx                  # 页面与快捷键
├── audio.js                 # WebAudio 合成音效
├── styles.css               # 全局样式
├── game/
│   ├── constants.js         # 难度配置与常量
│   ├── board.js             # 纯游戏逻辑（布雷、洪泛展开）
│   └── useMinesweeper.js    # useReducer 状态机 + 计时 + 最佳成绩
└── components/
    ├── Header.jsx
    ├── GameConsole.jsx      # 仪器面板 + 状态栏
    ├── Hud.jsx              # 雷数 / 计时 / 重置
    ├── Board.jsx            # 网格与指针交互
    ├── Cell.jsx             # 单格渲染
    ├── Footer.jsx           # 难度选择 / 最佳成绩 / 音效
    └── icons.jsx
```

## 玩法

- 左键揭开；右键或长按标旗
- 触屏可点状态栏右侧「标旗」按钮进入标旗模式，之后点格子直接插旗（再点一次取消）
- 点已揭开的数字格可快速排雷（周围旗数与数字一致时）
- 右上角可切换明暗主题，首次访问跟随系统，手动选择后会记住
- 键盘：方向键移动，`F` 标旗，`M` 切换标旗模式，`R` 重开，`1/2/3` 切换难度
- 难度：初级 9×9/10、中级 16×16/40、高级 30×16/99
- 首点安全；各难度最佳成绩保存在浏览器 localStorage