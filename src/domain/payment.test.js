import { describe, expect, it } from 'vitest'
import { splitPayment } from './payment'

describe('商品演示支付拆分', () => {
  it('余额足够时可全额使用余额', () => {
    expect(splitPayment(300, 500, 'balance')).toEqual({ balance: 300, external: 0 })
  })

  it('余额不足时可用余额加微信或支付宝补差', () => {
    expect(splitPayment(300, 200, 'wechat')).toEqual({ balance: 200, external: 100 })
    expect(splitPayment(300, 200, 'alipay')).toEqual({ balance: 200, external: 100 })
  })

  it('可不使用余额并全额走微信或支付宝', () => {
    expect(splitPayment(300, 200, 'wechat', false)).toEqual({ balance: 0, external: 300 })
    expect(splitPayment(300, 500, 'alipay', false)).toEqual({ balance: 0, external: 300 })
  })

  it('余额不足时不能选择仅余额支付', () => {
    expect(() => splitPayment(300, 200, 'balance')).toThrow('演示余额不足')
  })

  it('按分精确拆分小数金额', () => {
    expect(splitPayment(0.01, 0, 'wechat')).toEqual({ balance: 0, external: 0.01 })
    expect(() => splitPayment(0, 0, 'wechat')).toThrow('演示订单金额必须大于 0')
    expect(() => splitPayment(1e-10, 0, 'wechat')).toThrow('演示订单金额不得低于 0.01 元')
    expect(splitPayment(268.88, 68.01, 'wechat')).toEqual({ balance: 68.01, external: 200.87 })
    expect(() => splitPayment(0.001, 0, 'wechat')).toThrow('演示订单金额最多精确到分')
    expect(() => splitPayment(268, 0.001, 'wechat')).toThrow('演示余额最多精确到分')
  })

  it('商品收银台不接受礼品卡作为支付方式', () => {
    expect(() => splitPayment(300, 200, 'gift_card')).toThrow('不支持的演示支付方式')
  })
})
