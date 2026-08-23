# 企业小程序与礼品卡静态演示实施计划

> 执行者：在独立 Codex 任务中按 Dashi 顺序实施；每个行为先写失败测试，再写最小实现。

**目标：** 交付一个可点击的移动端小程序风格静态站点，完整展示企业直营商城与不记名礼品卡的核心规则。

**架构：** Vite + React + JavaScript + 原生 CSS；HashRouter 负责静态路由，Context 保存本次浏览器会话的演示状态，所有数据来自 `src/data/mockData.js`。

**边界：** 无后端、无真实支付、无远程服务、无大体积 UI 组件库。

---

## 任务 1：仓库与项目基础

**文件：** `AGENTS.md`、`README.md`、`docs/*`、`.gitignore`

- 初始化本地 Git 仓库并建立需求文档。
- 创建 Dashi 项目和任务拆分。
- 把文件夹加入 Codex，并创建独立开发任务。

## 任务 2：页面框架、导航和本地数据

**文件：** `package.json`、`vite.config.js`、`src/main.jsx`、`src/App.jsx`、`src/styles.css`、`src/data/mockData.js`、`src/components/AppShell.jsx`、`src/App.test.jsx`

先写失败测试，验证五栏导航、演示标识和首页核心入口：

```jsx
expect(screen.getByRole('navigation')).toHaveTextContent('首页分类礼品卡购物车我的')
expect(screen.getByText('演示数据')).toBeInTheDocument()
```

再搭建 HashRouter、移动端容器、品牌首页和统一视觉变量，使测试通过。

## 任务 3：商品浏览、购物车与下单链路

**文件：** `src/pages/HomePage.jsx`、`src/pages/ProductsPage.jsx`、`src/pages/ProductDetailPage.jsx`、`src/pages/CartPage.jsx`、`src/pages/CheckoutPage.jsx`、`src/store/DemoContext.jsx`、`src/store/cart.test.jsx`

先测试“商品加入购物车后总数和金额更新”，再实现本地购物车状态；随后测试并实现商品详情、购物车、确认订单的点击链路。

```jsx
expect(screen.getByTestId('cart-count')).toHaveTextContent('1')
expect(screen.getByTestId('order-total')).toHaveTextContent('¥')
```

## 任务 4：礼品卡购买、转赠、兑入和退卡链路

**文件：** `src/pages/GiftCardsPage.jsx`、`src/pages/GiftCardDetailPage.jsx`、`src/domain/giftCard.js`、`src/domain/giftCard.test.js`

以纯函数测试锁定规则：固定档位和自定义正整数金额、兑入必须全额、已兑入不可再转赠或退卡、未兑入才可按面值 90% 申请退卡。

```js
expect(redeemCard({ status: 'unredeemed', amount: 1000 }).balanceDelta).toBe(1000)
expect(() => transferCard({ status: 'redeemed' })).toThrow()
```

测试失败后实现最小状态机，再接入礼品卡页面和确认弹层。

## 任务 5：余额、支付与订单状态展示

**文件：** `src/domain/payment.js`、`src/domain/payment.test.js`、`src/pages/CheckoutPage.jsx`、`src/pages/PaymentResultPage.jsx`、`src/pages/AccountPage.jsx`

先测试三种支付方案的金额拆分，再实现结算选择、演示支付结果、余额明细和订单状态。

```js
expect(splitPayment(300, 200, 'wechat')).toEqual({ balance: 200, external: 100 })
```

所有结果页必须持续显示“演示数据，不产生真实扣款”。

## 任务 6：响应式、验证和收尾

**文件：** `src/styles.css`、`docs/CURRENT_STATE.md`、`docs/PAGES_AND_FLOWS.md`

- 在窄屏和常见 PC 视口检查无横向滚动、底部导航可用、主要按钮易点击。
- 运行 `npm test -- --run` 和 `npm run build`。
- 用本地浏览器走通商品购买与礼品卡兑入两条主链路。
- 把 Dashi 任务移至 `in_review`，同步当前状态与页面文档，不推送远程。
