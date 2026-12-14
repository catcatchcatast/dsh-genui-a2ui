# DSH 配套上下文与配置说明 (`dsh-config/`)

本目录保存与 `dsh-genui-a2ui@0.5.18-dec14.1` 配套的全部 DeepSeek Harness 上下文规范与配置模板，在完整保留上游 `v0.5.18`（6-chunk 流式分包、HITL 令牌隔离、安全脱敏、PTC 投影与子代理分级）的基础上，集成 AGY 视觉交互规范、确认卡永不超时、Express 自动容错与图片灯箱。

## 文件清单

| 文件 | 目标位置 | 作用 |
|---|---|---|
| `AGENTS.a2ui.md` | 追加到 `~/.dsh/AGENTS.md` | 用户级 AGY 全量视觉交互规范（与插件内置系统提示词相互呼应） |
| `cordis.patch.yml.example` | 合并到 `~/.dsh/profiles/<profile>/cordis.patch.yml` | 显式锁定 `defaultEnabled: true` 与 `askTimeoutDisabled: true` |
| `profile.package.json.example` | 参考合并到 `~/.dsh/profiles/<profile>/package.json` | 展示 `dependencies` 与 `dsh.profile.bundles` 的注册方式 |
| `dsh-genui-a2ui-state.json.example` | `~/.dsh/dsh-genui-a2ui-state.json` | 持久化默认开启状态，跨 Host 重启保留 |
