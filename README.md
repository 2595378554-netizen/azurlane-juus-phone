# 碧蓝大世界 2.0 · JUUS 港区总控终端（在线五路 CDN 秒开版）

为《碧蓝大世界 2.0》SillyTavern 角色卡定制的右侧悬浮总控小手机与 159 舰娘 675 套全皮肤立绘图床。

## 快速使用（在线策略 B 秒开）
- 角色卡 `碧蓝大世界-2.0.json` 已直接内置仅 ~2.3 KB 的在线启动壳脚本（`dist/酒馆助手脚本-碧蓝大世界·JUUS终端-在线版.json`）、配套正则与系统状态世界书。
- 首次启动联网拉取 `dist/azur_juus.bundle.js` 并缓存至浏览器 `localStorage`；后续打开 **0 延迟秒开**，后台通过 `cdn.jsdelivr.net` → `fastly.jsdelivr.net` → `testingcf.jsdelivr.net` → `gcore.jsdelivr.net` → `raw.githubusercontent.com` 5 路镜像静默检查热更，并在下次刷新生效。
- 159 张角色头像（`avatars/<舰名>.webp`）与 675 张原皮/换装立绘（`portraits/<舰名>.webp`、`portraits/<舰名>__s1.webp`…）同样内置 5 路 CDN 镜像自动故障切换与四级无感回退。

## 构建与校验命令（Windows PowerShell 5.1）

从 AIRP 根目录运行下方命令。直接打开 `preview.html` 即可预览本地构建，页面与酒馆使用同一 bundle，图片来自当前目录。顶部按钮可更换世界线、试用未开局状态、切换主题或模拟一轮正文。预览不会把剧情发送到酒馆。

- 设置中保存的副 API 地址、模型、明文密钥、自动活跃开关与间隔只存于当前浏览器的本地存储。公用设备上请使用「清除设置」。本地文件预览与酒馆站点各自保存配置。
- 群聊输入框旁的笑脸可选择表情，支持单独发送、附文字、@ 成员、查看大图和复用。常用页提供系统表情，最近页按群显示自己发过的表情。本机页可多选 GIF、WebP、PNG、JPG，单张不超过 8 MB。图片只存于当前站点的 IndexedDB，不会上传。聊天记录保存编号与短名称，副 API 接收已发送表情的短名称，不会收到图片或本机图库列表。跨设备缺图时，可重新导入同一文件恢复显示。
- 表情面板收录 8 组 194 张官方表情（89 张动图），可跨组搜索名称。舰娘可在群聊中选用少量候选表情。正式版从独立标签 `juus-stickers-v1` 按需加载原始 WebP，主分支只保留 `sticker_packs.json` 清单。克隆后如需本地预览，在手机仓库运行 `git restore --source=refs/tags/juus-stickers-v1 --worktree -- stickers`。编号与存档对应，后续扩充时保留原有顺序。
- 点首页或顶栏的资源栏即可选择自己的 PNG / WebP 图标，或恢复默认。自选图标只在本浏览器当前站点生效。四张默认图标位于 `icons/` 下，分别为 `gold.png`（物资）、`oil.png`（石油）、`cube.png`（心智魔方）和 `gems.png`（红尖尖）。构建时优先识别同名 WebP，缺图时显示内置矢量图标。心智魔方沿用原有的 `mind` 存档字段。
- 地图共 17 套分区昼夜图、98 处地点。点大区或在目标建筑处放大可进入分区，点具体地点或头像可查看驻留、前往或接引。「总图」返回原视野，「复位」回到完整总图。首页地点和地图定位键可从剧情地点找回当前建筑。各线分别记住缩放位置、分区、图层和昼夜偏好。
- 分区插画位于 `maps/detail/`，由 `juus_atlas.js` 定义地点名称、坐标、活动和定位别名。公寓、复式和庄园随住所等级切换，同一时间只开放一处。总图和局部图均用 1000 × 1333 坐标系，浏览地图不会移动角色，确认前往后才同步正文。
- 正文结算按聊天保存楼层指纹和操作记录。改写历史时重算资源和养成，已经不满足条件的操作会撤销。升级前的旧存档从首次载入的当前进度开始记录操作。
- 常规测试仅需 Node 自带模块。可选的 `node cards\碧蓝大世界\scripts\verify_juus_phone.js --dom` 还使用 jsdom 测试 iframe 内的实际控件和可视化开局器。

```powershell
python cards\碧蓝大世界\azurlane-juus-phone\build_azur_phone.py ; if ($LASTEXITCODE -eq 0) { node cards\碧蓝大世界\scripts\verify_juus_phone.js } ; if ($LASTEXITCODE -eq 0) { python cards\碧蓝大世界\scripts\sync_card.py } ; if ($LASTEXITCODE -eq 0) { python cards\碧蓝大世界\scripts\audit_card.py }
```
