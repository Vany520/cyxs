# 成影相随 · 3D 浏览器版

源码包保留了运行所需的原版移动、划船、支线、显示和房间模块。所有新版代码在 `lantern3d/`。请在包含 `package.json` 的目录中使用 Node.js 20 或以上版本。原项目已有依赖时可直接执行构建。新解压的源码包先运行 `npm ci`。

```powershell
node lantern3d/build.cjs
node dist/lantern3d/launch.mjs
```

启动器会显示本机地址。需要同一可信局域网的两台手机时，改用 `node dist/lantern3d/launch.mjs --lan` 并选择和手机连接在同一网络的网卡。房间服务依赖 `ws`，构建时会连同许可证一起打包。静态的 `offline.html` 与 `gallery.html` 可单独打开。

## 修改入口

- `campaign.mjs` 的 50 个条目指定章节、场所、地标、甲板材质和分段脚本。脚本中冒号前是机关名，冒号后每个字符映射到一排落脚面。每个区域在两人都着地后交接。
- `game.mjs` 负责落脚、复位、冲刺判定、同伴距离和通关。`locks.mjs` 管理站位、时序及合作状态，并接入原版 `variety.mjs`。`signals.js` 把相同机关数据画进世界。`river.mjs` 管理第 13 关。
- `cast.js`、`faces.js`、`wardrobe.js` 控制角色和动作。尾巴先固定在 `Torso` 的后腰正中，再让 `Tail` 节点旋转。模型在 Three.js 中生成，改动单独导出的 GLB 不会自动替换游戏模型。
- `mesh.js` 提供几何与分组合并。`sets.js`、`landmarks.js`、`scenery.js`、`port.js` 管理平台、建筑、环境和水道。`world.js` 管理相机和渲染。`miniature.js` 是展台和静态场景导出的共同入口。
- `app.js`、`hud.js`、`screens.js`、`controls.js`、`music.js` 分别管运行状态、关内显示、界面、输入和音效。`gallery.js` 提供独立模型展台。`build.cjs` 在打包时给练习和联机入口接上新版规则，保留原版接口。
- `art/01.webp` 是大厅画面，`02` 和 `03` 是角色定稿，`04` 至 `06` 是剧情，`11` 至 `15` 是章节背景。`art/levels/` 收录 50 份实际渲染的选关缩略图。Lucide 图标和许可在 `lucide/`。

## 测试与导出

浏览器测试与模型导出使用本机 Chrome。先完成构建，再运行以下命令。测试中的服务使用动态本机端口，运行结束会自动关闭。

```powershell
node lantern3d/test/routes.mjs
node lantern3d/test/edges.mjs
node lantern3d/test/browser.cjs
node lantern3d/test/keyboard.cjs
node lantern3d/test/room.mjs
node lantern3d/test/gallery.cjs
node lantern3d/models.cjs
node lantern3d/scenes.cjs
```

输出目录默认为 `dist/lantern3d/`，浏览器检查截图在 `dist/qa3d/`。改角色后重跑 `models.cjs`，改场景后重跑 `scenes.cjs`。首个位置参数可指定独立导出目录。
