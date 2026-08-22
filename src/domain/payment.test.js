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
})
