import { describe, expect, it } from 'vitest'
import { createDemoLogistics, giftCardOptions } from './mockData'

describe('礼品卡演示档位', () => {
  it('只提供六个固定整数档位，并单独支持自定义整数入口', () => {
    expect(giftCardOptions.map((option) => option.amount)).toEqual([200, 500, 1000, 2000, 3000, 5000])
    expect(giftCardOptions.every((option) => Number.isInteger(option.amount) && option.isDemo)).toBe(true)
  })
})

describe('模拟物流数据', () => {
  it('待发货订单不得提前出现出库或运输节点', () => {
    const logistics = createDemoLogistics('DEMO-NEW', '待发货（演示）')

    expect(logistics.events.map((event) => event.label)).toEqual([
      '订单已创建，等待模拟发货',
    ])
  })

  it('运输中订单按出库到冷链运输的顺序展示', () => {
    const logistics = createDemoLogistics('DEMO-TRANSIT', '运输中（演示）')

    expect(logistics.events.map((event) => event.label)).toEqual([
      '商品已出库（演示）',
      '冷链运输中（演示）',
    ])
  })

  it('已送达订单包含最终模拟送达节点', () => {
    const logistics = createDemoLogistics('DEMO-DONE', '已送达（演示）')

    expect(logistics.events.at(-1)).toMatchObject({
      label: '已模拟送达',
      isDemo: true,
    })
  })
})
