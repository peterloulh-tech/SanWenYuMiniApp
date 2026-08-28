# 我的账户、余额明细与业务记录中心 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有本地静态演示中补齐 `/account` 的账户首页、商城可用余额、余额明细、订单入口、礼品卡资产、转赠记录和退卡进度，并让这些入口随商品订单与礼品卡会话状态实时联动。

**Architecture:** 保留现有 `#/account` 作为唯一账户首页，复用 `/orders`、`/gift-cards` 和 `/gift-card-transfers` 现有页面，不新增真实账户、账本或重复记录路由。新增一个纯函数账户选择器集中计算资产与记录计数，`AccountPage` 只消费 Context 数据、渲染摘要/明细并提供可访问跳转；所有状态继续来自 `DemoContext` 和 `sessionStorage`。

**Tech Stack:** Vite、React、JavaScript、React Router HashRouter、原生 CSS、Vitest、Testing Library、lucide-react。

**Spec:** `docs/REQUIREMENTS.md`、`docs/PAGES_AND_FLOWS.md`、Dashi issue `ENTERPRISEMI-17`。

## Global Constraints

- 当前只建设企业自营三文鱼 2C 商城与不记名礼品卡的可点击前端静态演示。
- 页面、金额、订单、余额、退款、物流和记录必须明确为本地演示数据，不得伪装成真实结果。
- 不实现真实后端、真实支付/余额、身份认证、退卡审批、资金账本、运营后台、多商户或礼品卡二级市场。
- 礼品卡固定整数档位保持 200、500、1000、2000、3000、5000 元并支持自定义正整数；商品不能直接使用礼品卡支付。
- 兑入与退卡互斥；未兑入退卡统一按卡面值 90% 预计退款，策略版本为 `demo-2026-08-90pct`。
- 小程序最小金额为 0.01 元；支付拆分中的未使用部分才允许为 0 元。
- 全局视觉继续遵循 `projectFiles/ui-reference/01-selected-home-gift-card.png`，礼品卡卡面继续复用 `projectFiles/ui-reference/02-approved-gift-card-face.png`，不新增素材。
- 代码、文档、素材、Dashi 记录和 Git 历史只保存在本地，未经明确授权不发布、push 或同步。

## Execution Preflight

- [ ] Re-read `docs/CURRENT_STATE.md`, `taskctl issue get ENTERPRISEMI-17 --json`, and `taskctl comment list ENTERPRISEMI-17 --json`; if the issue scope or comments changed, reconcile this plan before editing code.
- [ ] Claim ENTERPRISEMI-17 with the immediately re-read issue version; if the write conflicts or another status is present, stop and re-read instead of implementing against stale state.

```bash
ISSUE_VERSION=$(taskctl issue get ENTERPRISEMI-17 --json | node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).task.version')
taskctl issue move ENTERPRISEMI-17 --status in_progress --if-version "$ISSUE_VERSION" --json
```
- [ ] Run `git status --short` and `git log -5 --oneline --decorate`; preserve any unrelated local changes.

### Task 1: 建立账户摘要与业务记录选择器

**Files:**
- Create: `src/domain/account.js`
- Create: `src/domain/account.test.js`

**Interfaces:**
- Consumes: `balance`, `transactions`, `orders`, `giftCards` 和 `giftCardTransfers` 数组，字段结构来自 `src/store/DemoContext.jsx` 与 `src/data/mockData.js`。
- Produces: `summarizeAccountState({ balance, transactions, orders, giftCards, giftCardTransfers })`，返回 `{ balance, transactionCount, orderCount, giftCardAssetCount, usableGiftCardCount, redeemedGiftCardCount, pendingTransferCount, transferRecordCount, returnPendingCount, returnedCount }`；`getAccountRecordGroups(state)` 返回 `[{ id, label, count, href, description }]`，固定产生 `orders`、`gift-cards`、`gift-card-transfers`、`returns` 四组。礼品卡资产排除 `returned` 终态，仍包括未兑入、转赠待领取、已兑入和退卡审核中的当前卡片。

- [ ] **Step 1: Write the failing tests**

```js
import { describe, expect, it } from 'vitest'
import { summarizeAccountState, getAccountRecordGroups } from './account'

describe('账户摘要选择器', () => {
  it('按礼品卡、转赠、订单和退卡状态计算账户计数', () => {
    const summary = summarizeAccountState({
      balance: 520,
      transactions: [{ id: 'tx', isDemo: true }],
      orders: [{ id: 'order', isDemo: true }],
      giftCards: [
        { id: 'a', status: 'unredeemed' },
        { id: 'b', status: 'transfer_pending' },
        { id: 'c', status: 'redeemed' },
        { id: 'd', status: 'return_pending' },
        { id: 'e', status: 'returned' },
      ],
      giftCardTransfers: [{ id: 'transfer', result: 'pending' }],
    })

    expect(summary).toEqual({
      balance: 520,
      transactionCount: 1,
      orderCount: 1,
      giftCardAssetCount: 4,
      usableGiftCardCount: 1,
      redeemedGiftCardCount: 1,
      pendingTransferCount: 1,
      transferRecordCount: 1,
      returnPendingCount: 1,
      returnedCount: 1,
    })
  })

  it('为账户业务记录中心提供稳定入口和空值安全计数', () => {
    const groups = getAccountRecordGroups({
      balance: 0,
      transactions: [],
      orders: [],
      giftCards: [],
      giftCardTransfers: [],
    })

    expect(groups.map(({ id, href, count }) => ({ id, href, count }))).toEqual([
      { id: 'orders', href: '/orders', count: 0 },
      { id: 'gift-cards', href: '/gift-cards', count: 0 },
      { id: 'gift-card-transfers', href: '/gift-card-transfers', count: 0 },
      { id: 'returns', href: '/account#returns', count: 0 },
    ])
  })
})
```

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm test -- --run src/domain/account.test.js`

Expected: FAIL because `src/domain/account.js` and its exported selectors do not exist.

- [ ] **Step 3: Write the minimal selectors**

```js
export function summarizeAccountState({ balance = 0, transactions = [], orders = [], giftCards = [], giftCardTransfers = [] }) {
  return {
    balance,
    transactionCount: transactions.length,
    orderCount: orders.length,
    giftCardAssetCount: giftCards.filter((card) => card.status !== 'returned').length,
    usableGiftCardCount: giftCards.filter((card) => card.status === 'unredeemed').length,
    redeemedGiftCardCount: giftCards.filter((card) => card.status === 'redeemed').length,
    pendingTransferCount: giftCardTransfers.filter((transfer) => transfer.result === 'pending').length,
    transferRecordCount: giftCardTransfers.length,
    returnPendingCount: giftCards.filter((card) => card.status === 'return_pending').length,
    returnedCount: giftCards.filter((card) => card.status === 'returned').length,
  }
}

export function getAccountRecordGroups(state) {
  const summary = summarizeAccountState(state)
  return [
    { id: 'orders', label: '订单状态', count: summary.orderCount, href: '/orders', description: '查看商品订单与模拟物流' },
    { id: 'gift-cards', label: '礼品卡资产', count: summary.giftCardAssetCount, href: '/gift-cards', description: '查看未兑入、转赠、兑入与退卡状态' },
    { id: 'gift-card-transfers', label: '转赠记录', count: summary.transferRecordCount, href: '/gift-card-transfers', description: '查看待领取、已领取和已撤回' },
    { id: 'returns', label: '退卡进度', count: summary.returnPendingCount + summary.returnedCount, href: '/account#returns', description: '查看退卡审核与终态演示' },
  ]
}
```

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npm test -- --run src/domain/account.test.js`

Expected: PASS with 2 tests.

- [ ] **Step 5: Commit the isolated domain change**

```bash
git add src/domain/account.js src/domain/account.test.js
git commit -m "feat: add account summary selectors"
```

### Task 2: 补齐账户首页、业务记录入口和联动展示

**Files:**
- Modify: `src/pages/AccountPage.jsx`
- Create: `src/pages/account.test.jsx`

**Interfaces:**
- Consumes: `useDemo()` values and `summarizeAccountState` / `getAccountRecordGroups` from Task 1.
- Produces: `/account` 页面中的演示账户身份、可用余额、余额明细列表、订单/礼品卡/转赠/退卡四个业务记录入口、退卡摘要和统一法律边界说明；链接分别进入现有 `/orders`、`/gift-cards`、`/gift-card-transfers` 或当前页 `/account#returns`。

- [ ] **Step 1: Write failing page tests**

```jsx
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import App from '../App'
import { DEMO_SESSION_STORAGE_KEY, createInitialDemoState } from '../store/sessionState'

function renderAccount() {
  return render(<App />, { wrapper: ({ children }) => <MemoryRouter initialEntries={['/account']}>{children}</MemoryRouter> })
}

it('账户首页展示余额、四类业务记录计数和现有页面入口', () => {
  renderAccount()

  expect(screen.getByRole('heading', { name: '我的账户' })).toBeInTheDocument()
  expect(screen.getByText('商城可用演示余额')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /订单状态.*2/ })).toHaveAttribute('href', '/orders')
  expect(screen.getByRole('link', { name: /礼品卡资产.*4/ })).toHaveAttribute('href', '/gift-cards')
  expect(screen.getByRole('link', { name: /转赠记录.*3/ })).toHaveAttribute('href', '/gift-card-transfers')
  expect(screen.getByRole('link', { name: /退卡进度.*2/ })).toHaveAttribute('href', '/account#returns')
  expect(screen.getByRole('heading', { name: '余额明细' }).closest('section')).toHaveTextContent('+¥500')
  expect(screen.getByText('本页不构成真实资产、交易、退款、物流或账户记录。')).toBeInTheDocument()
})

it('账户首页使用当前会话中的订单、卡片、转赠和退卡状态计数', () => {
  const state = createInitialDemoState()
  state.balance = 1520
  state.transactions = [{ id: 'TX-NEW', title: '礼品卡全额兑入', amount: 1000, type: 'income', date: '刚刚（演示）', isDemo: true }]
  state.orders = state.orders.slice(0, 1)
  state.giftCards = state.giftCards
    .filter((card) => ['redeemed', 'return_pending', 'returned'].includes(card.status))
    .map((card) => card.status === 'returned' ? { ...card, transferCount: 0 } : card)
  state.giftCardTransfers = state.giftCardTransfers.filter((transfer) => transfer.result === 'claimed')
  sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))

  renderAccount()

  const recordCenter = screen.getByRole('region', { name: '业务记录中心' })
  expect(within(recordCenter).getByRole('link', { name: /订单状态.*1/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /礼品卡资产.*2/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /转赠记录.*1/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /退卡进度.*2/ })).toBeInTheDocument()
  expect(screen.getByText('¥1520')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '余额明细' }).closest('section')).toHaveTextContent('+¥1000')
})

it('余额明细和订单没有记录时显示明确空态', () => {
  const state = createInitialDemoState()
  state.transactions = []
  state.orders = []
  sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))

  renderAccount()

  expect(screen.getByText('暂无演示余额明细')).toBeInTheDocument()
  expect(screen.getByText('暂无演示订单')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /订单状态.*0/ })).toHaveAttribute('href', '/orders')
})
```

- [ ] **Step 2: Run the focused page test to verify it fails**

Run: `npm test -- --run src/pages/account.test.jsx`

Expected: FAIL because the current page lacks the new heading, count-aware record links, business record center region, and complete legal note.

- [ ] **Step 3: Implement the page sections and accessible links**

Update `AccountPage` to:

1. Keep `demoAccount.name` and `balance` in the hero; add a visible `我的账户` heading and retain `演示账户与余额` plus `不代表真实资金` wording.
2. Replace the three plain shortcut items with one `业务记录中心` region containing four count-aware `Link` items generated from `getAccountRecordGroups`; each item includes a lucide icon, label, count/status and an accessible name such as `礼品卡资产 4 项`。
3. Keep the full `transactions` list under `余额明细`, showing income/expense icon, title, date and signed amount to two decimals where needed; add a clear empty state when the list is empty.
4. Keep the order preview linked to `/orders/:orderId`, show an empty state when there are no orders, and add the existing `查看全部订单` link.
5. Keep `returns` as the退卡 anchor and navigate through `/account#returns`, show both `return_pending` and `returned` cards with their existing derived 90% refund values or terminal status, and show an empty state otherwise.
6. End with `本页不构成真实资产、交易、退款、物流或账户记录。` and preserve the explicit “人工审核演示” / “本地演示数据” labels.

- [ ] **Step 4: Run focused page tests and the existing redemption regression**

Run: `npm test -- --run src/pages/account.test.jsx src/pages/giftCardRedemption.test.jsx src/App.test.jsx`

Expected: PASS; the existing balance/兑入/退卡 assertions continue to find the same `余额明细`, `退卡进度` and `/account` navigation semantics.

- [ ] **Step 5: Commit the account page change**

```bash
git add src/pages/AccountPage.jsx src/pages/account.test.jsx
git commit -m "feat: complete account records center"
```

### Task 3: Align account visuals and responsive behavior

**Files:**
- Modify: `src/styles.css`
- Test: `src/pages/account.test.jsx` for stable labels/empty states; visual checks are performed in the browser rather than encoded as brittle pixel assertions

**Interfaces:**
- Consumes: the class names and four record groups emitted by `AccountPage`.
- Produces: a dense, scan-friendly account surface consistent with the approved deep-sea blue, salmon orange and silver-gray system at 320px, 390px, 430px and centered desktop widths.

- [ ] **Step 1: Add styles for count-aware shortcuts and record center**

Use the existing account tokens and classes. Keep fixed/controlled dimensions for icon tiles and avoid introducing new gradients or image assets. Add styles for:

```css
.account-shortcuts { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.account-shortcuts a strong,
.account-record-center a strong { font-size: 12px; font-variant-numeric: tabular-nums; }
.account-record-center { display: grid; gap: 8px; }
```

Add a narrow-screen rule at `max-width: 360px` that uses a two-column shortcut grid and keeps labels/counts inside their tiles; preserve the existing bottom navigation clearance.

- [ ] **Step 2: Run the page tests and production build**

Run: `npm test -- --run src/pages/account.test.jsx && npm run build && git diff --check`

Expected: all focused tests pass, Vite production build succeeds, `git diff --check` reports no whitespace errors.

- [ ] **Step 3: Commit the visual change**

```bash
git add src/styles.css
git commit -m "style: refine account record center"
```

### Task 4: Documentation, full verification, and review handoff

**Files:**
- Modify: `docs/PAGES_AND_FLOWS.md`
- Modify: `docs/CURRENT_STATE.md`

**Interfaces:**
- Consumes: the completed `/account` behavior and verification results from Tasks 1–3.
- Produces: synchronized route/flow documentation, a current-state entry for ENTERPRISEMI-17, and a Dashi `in_review` handoff comment; no remote publication.

- [ ] **Step 1: Update page-flow documentation**

In `docs/PAGES_AND_FLOWS.md`, expand the `#/account` row and “我的” section to name the four business record destinations, the balance detail empty state, and the fact that counts derive from local orders, gift cards, transfers and return states. Do not add a route unless implementation has demonstrably required one.

- [ ] **Step 2: Run the full verification gate**

Run:

```bash
npm test -- --run
npm run build
git diff --check
```

Expected: all tests pass, production build succeeds, and no whitespace errors are reported. Manually inspect `/account`, `/orders`, `/gift-cards`, `/gift-card-transfers`, and the `/account#returns` anchor at 320px, 390px, 430px and centered 1280px; confirm no horizontal overflow, no bottom-nav overlap, correct count updates after兑入/消费/转赠/退卡, and zero console errors or warnings.

- [ ] **Step 3: Record the verified current state**

Append the completed ENTERPRISEMI-17 result, test/build status, browser dimensions, local-only restriction and next action (ENTERPRISEMI-18) to `docs/CURRENT_STATE.md`.

- [ ] **Step 4: Verify and commit the synchronized documentation**

```bash
git diff --check
git add docs/PAGES_AND_FLOWS.md docs/CURRENT_STATE.md
git commit -m "docs: record account records center delivery"
```

Expected: `git diff --check` reports no whitespace errors and the commit contains only ENTERPRISEMI-17 documentation changes.

- [ ] **Step 5: Hand off the completed local work for review**

Read the latest issue and comments again. Add a concise Dashi comment with implemented behavior, full verification evidence, responsive/browser results, effective limits, and the local commit hashes. Move `ENTERPRISEMI-17` from `in_progress` to `in_review` with the latest `--if-version`; do not move it to `done` until the user explicitly confirms acceptance.

## Self-Review Checklist

- All task requirements map to an account hero, balance detail list, four record destinations, linked order preview, linked gift-card/transfer pages, and return progress.
- No real account, ledger, payment, refund, authentication, backend, new image, dependency, or public deployment is introduced.
- Existing session schema remains valid because all new values are derived from current arrays; no migration is needed.
- Existing ENTERPRISEMI-13/14/15/16 regressions remain covered, and new account selectors/page tests cover empty and populated account states.
- The plan uses exact existing routes and status names, and all monetary displays remain cent-precise or inherited from validated session data.
