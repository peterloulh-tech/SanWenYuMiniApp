import { describe, expect, it } from 'vitest'
import { categories, createDemoLogistics, giftCardOptions, products } from './mockData'

describe('商品演示数据', () => {
  it('覆盖五个已确认分类且每类都有本地 Mock 商品', () => {
    expect(categories).toEqual(['全部', '冻品', '烟熏即食', '深加工', '家庭装', '节庆礼盒'])

    for (const category of categories.slice(1)) {
      expect(products.some((product) => product.category === category)).toBe(true)
    }
  })

  it('每个商品都提供可选规格、演示库存与冷链说明', () => {
    for (const product of products) {
      expect(product).toMatchObject({
        isDemo: true,
        deliveryLabel: expect.stringContaining('演示'),
        storageLabel: expect.stringContaining('演示'),
      })
      expect(product.specs.length).toBeGreaterThan(1)
      expect(product.specs.every((spec) => spec.price >= 0.01 && Number.isInteger(spec.stock) && spec.stock >= 0)).toBe(true)
      expect(product.price).toBe(Math.min(...product.specs.map((spec) => spec.price)))
    }
  })
})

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
