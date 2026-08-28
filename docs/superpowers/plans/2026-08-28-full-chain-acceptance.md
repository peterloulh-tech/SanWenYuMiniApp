# 全链路响应式验收与文档收尾 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成 ENTERPRISEMI-18 的全链路、核心规则、响应式、自动测试和本地文档收尾验收。

**Architecture:** 不新增业务子系统或页面；先以现有领域、会话和页面测试作为自动化基线，再以真实浏览器按固定视口验证跨路由链路。只对实测发现的缺口执行最小 TDD 修复，最后同步项目事实文档和 Dashi。

**Tech Stack:** Vite + React + JavaScript + 原生 CSS，HashRouter，Vitest + Testing Library，in-app Browser。

**Spec:** `docs/REQUIREMENTS.md`，`docs/PAGES_AND_FLOWS.md`，Dashi `ENTERPRISEMI-18`

## Global Constraints

- 仅构建企业自营三文鱼 2C 商城与不记名礼品卡的可点击前端静态演示。
- 固定礼品卡档位为 `200、500、1000、2000、3000、5000` 元，并支持自定义正整数金额。
- 未兑入礼品卡按卡面值 `90%` 预计退款，策略版本为 `demo-2026-08-90pct`。
- 小程序最小金额为 `0.01` 元；只有未使用的支付构成等必要状态允许为 `0`。
- 礼品卡不能直接支付商品；兑入、转赠待领取与退卡状态必须互斥。
- 所有金额、支付、退款、订单、库存、账户和物流结果必须明确为本地演示数据。
- 不增加依赖、图片、真实后端、身份、支付、审批、账本、后台或二级市场。
- 只在本地保存文件、Dashi 记录和 Git 历史；不发布、不 push、不建立远程 PR。

---

### Task 1: 核心规则与自动化基线

**Files:**
- Inspect: `src/domain/giftCard.js`
- Inspect: `src/domain/payment.js`
- Inspect: `src/data/mockData.js`
- Inspect: `src/store/sessionState.js`
- Test: `src/domain/giftCard.test.js`
- Test: `src/domain/payment.test.js`
- Test: `src/data/mockData.test.js`
- Test: `src/store/sessionState.test.js`

**Interfaces:**
- Consumes: `GIFT_CARD_RETURN_POLICY`、`giftCardOptions`、`createGiftCard()`、`requestCardReturn()`、`splitPayment()`、`loadDemoSession()`
- Produces: 已验证的六档金额、自定义整数、90% 退卡、0.01 元下限与会话防篡改基线

- [x] **Step 1: 扫描禁止的旧规则残留**

Run:

```bash
rg -n "88%|88％|0\\.88|95%|95％|0\\.95|五档|七档|九档|单卡.{0,8}上限|套餐购卡|组合购卡" src AGENTS.md README.md docs/REQUIREMENTS.md docs/PAGES_AND_FLOWS.md docs/PROJECT_OVERVIEW.md docs/UI_REFERENCE.md
```

Expected: 零命中；历史计划、变更记录中对旧逻辑的否定性描述不参与产品残留判定。

- [x] **Step 2: 运行核心规则目标测试**

Run:

```bash
npm test -- --run src/domain/giftCard.test.js src/domain/payment.test.js src/data/mockData.test.js src/store/sessionState.test.js
```

Expected: 四个测试文件全部通过，无警告。

- [x] **Step 3: 处理规则缺口**

若 Step 1 或 Step 2 失败，先在直接对应的现有测试文件中新增一个最小回归用例，运行该单项用例确认它因实际缺口失败；然后只修改对应领域、Mock 或会话校验文件，重跑单项与 Step 2。若基线全部通过，不制造重复测试。

- [x] **Step 4: 提交独立的规则修复（仅在 Step 3 产生变更时）**

```bash
git add src/domain src/data src/store
git commit -m "fix: close task 18 rule gaps"
```

### Task 2: 页面与跨路由自动化验收

**Files:**
- Test: `src/App.test.jsx`
- Test: `src/store/cart.test.jsx`
- Test: `src/pages/products.test.jsx`
- Test: `src/pages/orders.test.jsx`
- Test: `src/pages/giftCardTransfers.test.jsx`
- Test: `src/pages/giftCardRedemption.test.jsx`
- Test: `src/pages/account.test.jsx`

**Interfaces:**
- Consumes: `App`、`DemoProvider`、HashRouter 路由、`sessionStorage` 演示会话
- Produces: 商品购买、订单物流、礼品卡购买/转赠/领取/撤回/兑入/退卡和账户联动的可重现自动化证据

- [x] **Step 1: 运行页面与链路目标测试**

Run:

```bash
npm test -- --run src/App.test.jsx src/store/cart.test.jsx src/pages/products.test.jsx src/pages/orders.test.jsx src/pages/giftCardTransfers.test.jsx src/pages/giftCardRedemption.test.jsx src/pages/account.test.jsx
```

Expected: 七个测试文件全部通过，测试覆盖空态、禁用态、返回入口、演示标识和跨页状态。

- [x] **Step 2: 处理页面或链路缺口**

若目标测试失败，先在与失败链路直接对应的测试文件中写最小回归用例，确认因行为缺口而失败，再修改该页面/组件/上下文的最小实现。修复后重跑失败用例和 Task 2 Step 1；基线通过时不做无关重构。

- [x] **Step 3: 运行全量测试和生产构建**

Run:

```bash
npm test -- --run
npm run build
```

Expected: 全部 Vitest 用例通过；Vite 生产构建成功，无错误。

- [x] **Step 4: 提交独立的链路修复（仅在 Step 2 产生变更时）**

```bash
git add src
git commit -m "fix: close task 18 flow gaps"
```

### Task 3: 320/390/430/PC 响应式全链路验收

**Files:**
- Inspect: `src/styles.css`
- Inspect: `src/components/AppShell.jsx`
- Inspect: `src/pages/*.jsx`
- Modify only on verified defect: the directly affected `src/pages/*.jsx`, `src/components/*.jsx`, or `src/styles.css`
- Test only on verified behavior defect: the directly affected existing `*.test.jsx`

**Interfaces:**
- Consumes: 本地 Vite 服务、HashRouter、真实 DOM 布局、四类视口
- Produces: 无整页横向溢出、PC 430px 画布居中、底部导航不遮挡、主链路可点击且控制台无错误/警告的验收证据

- [x] **Step 1: 启动本地演示服务**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: Vite 输出本地地址，不占用已在使用的端口。

- [x] **Step 2: 验证视口布局不变式**

在 `320x800`、`390x844`、`430x932`、`1280x900` 下依次检查首页、分类、商品详情、购物车、结算、订单列表/详情、礼品卡中心/详情/转赠记录和我的：

```text
document.documentElement.scrollWidth <= window.innerWidth
document.querySelector('.app-shell').getBoundingClientRect().width <= 430
1280px 时应用画布左右留白近似相等
页面末尾内容、固定操作条与底部导航不重叠
只有商品轨道和分类栏可以在自身容器内横向滚动
```

- [x] **Step 3: 走通商品与订单链路**

```text
首页 -> 分类 -> 商品详情 -> 选规格/数量 -> 加入购物车
-> 购物车数量/删除/禁用边界 -> 确认订单 -> 选支付方式
-> 演示支付结果 -> 订单详情 -> 模拟物流 -> 我的订单
```

核对商品、金额、库存、支付拆分、订单和物流均有演示语义，礼品卡不出现在商品支付选项中。

- [x] **Step 4: 走通礼品卡与账户链路**

```text
礼品卡中心 -> 六档固定金额/自定义正整数 -> 微信/支付宝演示购买
-> 购卡成功 -> 卡包 -> 转赠 -> 分享结果 -> 领取或撤回 -> 转赠记录
未兑入卡 -> 一次性全额兑入 -> 我的余额与明细
未兑入卡 -> 按面值 90% 退卡申请 -> 审核中 -> 我的退卡进度
```

核对转赠待领取、兑入和退卡的操作互斥，已兑入和已退卡终态只读，并核对关键返回路径、空态与演示标识。

- [x] **Step 5: 对确认的响应式或交互缺陷执行最小修复**

行为缺陷必须先增加失败回归测试并确认失败原因；纯 CSS 布局缺陷先记录可重现的路由、视口和 DOM 几何数据，再仅修改直接相关选择器。修复后重跑目标测试，并对四类视口做一次确认复核。

- [x] **Step 6: 提交独立的响应式修复（仅在 Step 5 产生变更时）**

```bash
git add src
git commit -m "fix: close task 18 responsive gaps"
```

### Task 4: 最终门禁、文档与 Dashi 收尾

**Files:**
- Modify: `docs/CURRENT_STATE.md`
- Modify: `docs/PAGES_AND_FLOWS.md`
- Modify only if facts changed: `docs/REQUIREMENTS.md`、`docs/UI_REFERENCE.md`、`docs/CHANGELOG.md`
- Add: `docs/superpowers/plans/2026-08-28-full-chain-acceptance.md`

**Interfaces:**
- Consumes: Task 1-3 的实际验证结果、限制与本地提交
- Produces: 可恢复的项目当前状态、最终验收记录与 Dashi `in_review` 交付状态

- [x] **Step 1: 同步项目文档**

`docs/PAGES_AND_FLOWS.md` 记录本轮已验证的全链路、空/禁用/返回状态与四类视口；`docs/CURRENT_STATE.md` 记录 ENTERPRISEMI-18 的自动测试、构建、残留扫描、浏览器结果、有效限制和下一步。只在业务或视觉事实实际改变时才修改其他文档。

- [x] **Step 2: 运行最终验证门禁**

Run:

```bash
npm test -- --run
npm run build
git diff --check
git status --short
```

Expected: 所有测试通过，构建成功，`git diff --check` 零输出；`git status --short` 只包含 ENTERPRISEMI-18 直接文件。

- [x] **Step 3: 本地提交任务 18 收尾文件**

```bash
git add docs/CURRENT_STATE.md docs/PAGES_AND_FLOWS.md docs/superpowers/plans/2026-08-28-full-chain-acceptance.md
git commit -m "docs: complete task 18 acceptance"
```

- [ ] **Step 4: 同步 Dashi 并进入审查**

重读 `ENTERPRISEMI-18` 获取最新版本，添加一条包含实际完成、精确测试数、构建/扫描/浏览器结果、文档同步、有效限制和本地提交号的交付评论，然后使用最新 `version` 移动到 `in_review`。未经用户明确验收不移动到 `done`。
