# 企业小程序与礼品卡

三文鱼企业直营商城与不记名礼品卡小程序的前端静态演示项目。

当前目标是用本地 Mock 数据展示商品浏览、购物车、结算、礼品卡购买/转赠/兑入/退卡申请，以及余额和订单状态。项目不连接真实支付、账户或审批系统。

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

- 需求基线：`docs/requirements/三文鱼企业直营商城与不记名礼品卡小程序总体方案_V1.0.docx`
- 页面与链路：`docs/PAGES_AND_FLOWS.md`
- 当前状态：`docs/CURRENT_STATE.md`
- 实施计划：`docs/superpowers/plans/2026-08-22-static-demo.md`
