# 门徒  - Token 监控与提醒

极简主义 Token 监控插件。它潜伏在系统底层，在 Prompt 组装完成的毫秒间隙精准计算 Token 用量，防止上下文溢出（OOM）或 API 费用爆炸。

## 核心特性 (Features)

* **🎯 官方级精准 (Pixel-Perfect Accuracy)**
    直接调用 SillyTavern 内部 `tokenizer` 接口，与官方计算逻辑完全同步，拒绝估算误差。
* **🔇 极简静音 (Silent & Minimalist)**
    无音效、无多余 UI、无确认按钮。它不会打扰你的沉浸式体验，只在 Token 超标时通过顶部纯文本弹窗进行警告。
* **⚡ 自动热更新 (Auto-Save)**
    修改阈值即刻生效，无需手动保存。
* **🛡️ 预生成拦截 (Pre-Generation Intercept)**
    在请求发送给 LLM **之前** 进行拦截检测，从源头杜绝“聊嗨了爆显存”的惨剧。

## 使用说明 (Usage)

1. 打开酒馆上方的 **Extensions** 菜单。
2. 找到 **🐷 The Pig / 门徒** 面板。
3. 在 **“报警阈值”** 输入框中填入你的模型 Token 上限（单位：万）。
    * *例如：输入 `0.8` 代表 8000 tokens。*
    * *例如：输入 `2.4` 代表 24000 tokens。*
4. **无需保存**，插件已自动接管监控。

## 警告机制 (Alert System)

当即将发送的上下文超过设定阈值时，会弹出警告。

---
*Created for the ultimate immersive experience.*