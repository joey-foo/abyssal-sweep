# 深潜扫雷 · ABYSSAL SWEEP

深海声呐主题的扫雷游戏，单文件静态站点（HTML + CSS + 原生 JS，无构建依赖）。

## 在线地址

- CloudBase（国内直连，主用）：https://underground-pig-d0fehf78b2668aea-1548539617.tcloudbaseapp.com/
- GitHub Pages（长期备份）：https://joey-foo.github.io/abyssal-sweep/
- 源码仓库：https://github.com/joey-foo/abyssal-sweep

托管：腾讯云 CloudBase 静态网站托管（上海地域，默认二级域名，无需备案）+ GitHub Pages。

## 本地预览

```bash
python3 -m http.server 8123
# 打开 http://127.0.0.1:8123/
```

## 更新线上版本

修改 `index.html` 后执行：

```bash
./deploy.sh
```

脚本会同步 `index.html` 到 `dist/` 并上传到 CloudBase。

- 环境 ID：`underground-pig-d0fehf78b2668aea`
- 地域：`ap-shanghai`
- 环境类型：体验版，到期时间 **2027-06-02**，到期前需在腾讯云 CloudBase 控制台续期/升级，否则环境停用

## 玩法

- 左键揭开；右键或长按标旗
- 点已揭开的数字格可快速排雷（周围旗数与数字一致时）
- 键盘：方向键移动，`F` 标旗，`R` 重开，`1/2/3` 切换难度
- 难度：初级 9×9/10、中级 16×16/40、高级 30×16/99
- 首点安全；各难度最佳成绩保存在浏览器 localStorage