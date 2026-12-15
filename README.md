# 碧蓝大世界 2.0 · JUUS 港区总控终端（在线五路 CDN 秒开版）

为《碧蓝大世界 2.0》SillyTavern 角色卡定制的右侧悬浮总控小手机与 159 舰娘 675 套全皮肤立绘图床。

## 快速使用（在线策略 B 秒开）
- 角色卡 `碧蓝大世界-2.0.json` 已直接内置仅 ~2.3 KB 的在线启动壳脚本（`dist/酒馆助手脚本-碧蓝大世界·JUUS终端-在线版.json`）、配套正则与系统状态世界书。
- 首次启动联网拉取 `dist/azur_juus.bundle.js` 并缓存至浏览器 `localStorage`；后续打开 **0 延迟秒开**，后台通过 `cdn.jsdelivr.net` → `fastly.jsdelivr.net` → `testingcf.jsdelivr.net` → `gcore.jsdelivr.net` → `raw.githubusercontent.com` 5 路镜像静默检查热更，并在下次刷新生效。
- 159 张角色头像（`avatars/<舰名>.webp`）与 675 张原皮/换装立绘（`portraits/<舰名>.webp`、`portraits/<舰名>__s1.webp`…）同样内置 5 路 CDN 镜像自动故障切换与四级无感回退。

## 构建与校验命令（Windows PowerShell 5.1）

```powershell
python cards\碧蓝大世界\azurlane-juus-phone\build_azur_phone.py ; if ($LASTEXITCODE -eq 0) { node cards\碧蓝大世界\scripts\verify_juus_phone.js } ; if ($LASTEXITCODE -eq 0) { python cards\碧蓝大世界\scripts\sync_card.py } ; if ($LASTEXITCODE -eq 0) { python cards\碧蓝大世界\scripts\audit_card.py }
```
