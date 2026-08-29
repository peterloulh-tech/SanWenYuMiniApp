# 企业小程序与礼品卡

三文鱼企业直营商城与不记名礼品卡小程序的前端静态演示项目。

当前目标是用本地 Mock 数据展示商品浏览、购物车、结算、礼品卡购买/转赠/兑入/退卡申请，以及余额和订单状态。项目不连接真实支付、账户或审批系统。

## 远端与公网演示

- 源码与项目文档：<https://github.com/peterloulh-tech/SanWenYuMiniApp/tree/source/codex-static-demo-mvp>
- 公网演示（仅生产构建产物）：<https://peterloulh-tech.github.io/SanWenYuMiniApp/>

上述公开发布已获用户明确授权；页面中的商品、金额、账户、支付、订单和物流均为公开演示数据。

## 本地运行

```bash
npm install
npm run dev
```

打开终端显示的本地地址即可评审。应用使用 HashRouter，建议从 `#/` 首页开始；刷新浏览器会重置全部演示状态。

验证命令：

```bash
npm test -- --run
npm run build
```

## 文档

- 需求基线：`docs/REQUIREMENTS.md`
- 页面与链路：`docs/PAGES_AND_FLOWS.md`
- 当前状态：`docs/CURRENT_STATE.md`
- 实施计划：`docs/superpowers/plans/2026-08-22-static-demo.md`
