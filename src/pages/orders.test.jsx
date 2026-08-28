import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('演示订单与物流链路', () => {
  it('订单列表展示商品摘要、支付方式并进入对应订单详情', () => {
    render(
      <MemoryRouter initialEntries={['/orders']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: '我的订单' })).toBeInTheDocument()
    const orderLink = screen.getByRole('link', { name: /查看订单 DEMO-20260818/ })
    expect(orderLink).toHaveAttribute('href', '/orders/DEMO-20260818')
    expect(orderLink).toHaveTextContent('轻烟熏三文鱼')
    expect(orderLink).toHaveTextContent('全额微信（演示）')
    expect(orderLink).toHaveTextContent('¥158.00')
  })

  it('订单详情同时展示商品、演示地址、支付构成与顺序物流节点', () => {
    render(
      <MemoryRouter initialEntries={['/orders/DEMO-20260818']}>
        <App />
      </MemoryRouter>,
    )

    const detailHeading = screen.getByRole('heading', { name: '订单详情' })
    expect(detailHeading).toBeInTheDocument()
    expect(within(detailHeading.closest('header')).getByText('运输中（演示）')).toBeInTheDocument()
    expect(screen.getByText('轻烟熏三文鱼')).toBeInTheDocument()
    expect(screen.getByText('上海市浦东新区海岸路 88 号（演示地址）')).toBeInTheDocument()

    const payment = screen.getByRole('region', { name: '支付构成' })
    expect(payment).toHaveTextContent('演示余额¥0.00')
    expect(payment).toHaveTextContent('外部渠道演示¥158.00')
    expect(payment).toHaveTextContent('订单合计¥158.00')

    const logistics = screen.getByRole('region', { name: '模拟物流' })
    expect(within(logistics).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '商品已出库（演示）2026-08-18 09:30（演示）',
      '冷链运输中（演示）2026-08-18 14:20（演示）',
    ])
  })

  it('我的页面将订单入口和订单概览接入独立订单页面', () => {
    render(
      <MemoryRouter initialEntries={['/account']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /订单状态.*2/ })).toHaveAttribute('href', '/orders')
    expect(screen.getByRole('link', { name: /查看全部订单/ })).toHaveAttribute('href', '/orders')
    expect(screen.getByRole('link', { name: /查看订单 DEMO-20260818/ })).toHaveAttribute('href', '/orders/DEMO-20260818')
  })
})
