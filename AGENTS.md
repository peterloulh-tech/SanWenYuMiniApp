# 企业小程序与礼品卡：项目执行规则

## 开始工作

- 先读 `docs/CURRENT_STATE.md`，按其中的“下一步唯一动作”继续。
- 确认 Dashi 项目为 `enterprise-miniapp-gift-card`，读取当前任务和全部评论。
- 执行 `git status --short`、`git log -5 --oneline --decorate`；只读取任务直接相关资料并保留其他本地改动。

## 项目范围

- 当前只建设企业自营三文鱼 2C 商城与不记名礼品卡的可点击前端静态演示。
- 技术栈为 Vite + React + JavaScript + 原生 CSS、HashRouter 和本地 Mock 数据。
- 当前唯一业务基线为 `docs/REQUIREMENTS.md`。
- 页面与首页视觉已经确认；只有改变页面范围、核心链路、礼品卡规则或整体视觉方向时才重新确认。

## 硬规则

1. 所有代码、文档、素材、Dashi 记录与 Git 历史只保存在本地；未经用户明确授权，禁止上传、发布、push、远程 PR 或同步。
2. 金额、支付、退款、审核、账户、订单、库存和物流必须明确为演示数据，不得伪装成真实结果。
3. 不实现真实后端、真实支付/余额、身份认证、退卡审批、资金账本、运营后台、多商户或礼品卡二级市场。
4. 礼品卡核心规则不得弱化：不记名；固定整数档位为 200、500、1000、2000、3000、5000 元并支持自定义正整数金额；真实资金单独购买；单卡一次性全额兑入；兑入与退卡互斥。
5. 礼品卡不能直接支付商品；商品只展示余额、余额加微信/支付宝补差或全额微信/支付宝，商品退款不得把余额转换为现金。
6. 未兑入礼品卡退卡统一按卡面值的 90% 预计退款；以后只能经用户明确确认并同步规则、测试和页面后调整，不能由审核人员对单笔申请随意决定。
7. 小程序最小金额暂定 0.01 元；所有可配置、计算和展示的演示金额不得低于该值，零值只用于未使用的支付构成等必要状态。
8. 全局 UI 唯一视觉基线是 `projectFiles/ui-reference/01-selected-home-gift-card.png`；礼品卡卡面唯一素材是 `projectFiles/ui-reference/02-approved-gift-card-face.png`。项目不保留其他参考图或衍生图，图中业务内容不能覆盖当前需求。
9. 核心状态、金额和关键链路使用轻量 TDD；不做无关重构、批量格式化、提前抽象或未来系统预建设。
10. 进入 `in_review` 前按变更类型完成验证，并同步 Dashi、`CURRENT_STATE.md` 及受影响文档；具体门禁见 `docs/DEVELOPMENT_WORKFLOW.md`。

## 冲突处理

- 业务：用户最新明确确认 > `REQUIREMENTS.md` 当前适用口径 > 现有代码与 Mock 数据。
- 流程：用户最新明确要求 > 本文件 > `DEVELOPMENT_WORKFLOW.md`。
- 视觉：用户最新确认 > `UI_REFERENCE.md` > 现有页面。参考图中的商品、价格、资质和物流文字不构成业务要求。

## 按需阅读

- 恢复与下一步：`docs/CURRENT_STATE.md`
- 定位：`docs/PROJECT_OVERVIEW.md`
- 业务规则：`docs/REQUIREMENTS.md`
- 路由与链路：`docs/PAGES_AND_FLOWS.md`
- 视觉：`docs/UI_REFERENCE.md`
- 开发与收尾：`docs/DEVELOPMENT_WORKFLOW.md`
- 素材：`docs/ASSET_SOURCES.md`
- 方向变化：`docs/CHANGELOG.md`
