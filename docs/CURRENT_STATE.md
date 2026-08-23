# 当前状态

更新时间：2026-08-23

## 当前阶段

- 已完成 Vite + React + JavaScript 静态应用，使用 HashRouter、本地 Mock 数据和浏览器会话 Context。
- 已完成约 430px 移动端小程序画布、PC 居中展示、五栏底部导航和统一“演示数据”标识。
- 已完成商品分类、详情、购物车、确认订单、支付结果、订单与演示物流展示。
- 已完成礼品卡面值/1688 元组合、我的卡、转赠/领取、一次性全额兑入和未兑入退卡申请。
- 已完成余额支付、余额加微信/支付宝补差和全额微信/支付宝演示选项。
- 礼品卡状态与支付金额拆分已有纯函数测试；商品支付和礼品卡兑入主链路已完成本地浏览器验收。
- ENTERPRISEMI-2 至 ENTERPRISEMI-6 已完成本地实现与自验证，均在 `in_review` 等待用户验收。

## 基础规则体系

- ENTERPRISEMI-7 已完成规则文档、自检与本地提交，处于 `in_review` 等待用户验收。
- 常驻入口为根目录 `AGENTS.md`，以及 `PROJECT_OVERVIEW.md`、`REQUIREMENTS.md`、`PAGES_AND_FLOWS.md`、`UI_REFERENCE.md`、`DEVELOPMENT_WORKFLOW.md`、`ASSET_SOURCES.md`、`CURRENT_STATE.md` 和 `CHANGELOG.md`。
- 已将用户于 2026-08-23 选定的首页图归档为 `projectFiles/ui-reference/01-selected-home-gift-card.png`，并确定深海蓝、鲑鱼橙、银灰礼品卡、移动端画布和五栏导航方向。
- 未新增独立 `GIFT_CARD_RULES.md`；礼品卡长期硬规则由 `AGENTS.md` 与 `REQUIREMENTS.md` 共同锁定，避免重复维护。
- 最近验证基线：4 个 Vitest 文件、11 项测试全部通过，`npm run build` 和 `git diff --check` 通过。

## 已知实现差异

- V1.0 需求基线确认未兑入卡退卡固定收取 3% 服务费，退款额为面值的 97%，审核人员不能临时改变费率。
- 当前 `src/domain/giftCard.js` 仍按面值 90% 估算，页面仍写“最终金额以审核结果为准”。这是现有实现偏差，本次文档任务不越权修改代码；后续应先写失败测试再对齐领域函数和页面文案。

## 固定边界

- 当前只做本地前端静态演示，不代表真实支付、余额、订单、物流、审核或企业资质。
- 不连接真实后端、支付渠道、身份系统、退款、资金账户或运营后台。
- 1688 元只能由 1000 元与 688 元两张独立礼品卡组成。
- 未经用户明确授权，不推送、上传、发布或同步任何代码、文档和素材。

## 下一步唯一动作

由用户评审 ENTERPRISEMI-7 的基础规则文档；验收后将任务标记 `done`，随后另行用轻量 TDD 对齐退卡固定 3% 服务费的现有实现偏差。
