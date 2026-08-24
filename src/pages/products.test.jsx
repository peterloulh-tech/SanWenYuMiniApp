import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'

describe('商品分类与详情', () => {
  it('切换五个商品分类后只展示当前分类的演示商品', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products']}>
        <App />
      </MemoryRouter>,
    )

    const filters = screen.getByRole('group', { name: '商品分类' })
    expect(within(filters).getAllByRole('button').map((button) => button.textContent)).toEqual([
      '全部',
      '冻品',
      '烟熏即食',
      '深加工',
      '家庭装',
      '节庆礼盒',
    ])

    await user.click(within(filters).getByRole('button', { name: '家庭装' }))

    expect(within(filters).getByRole('button', { name: '家庭装' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('家庭分享三文鱼')).toBeInTheDocument()
    expect(screen.queryByText('轻烟熏三文鱼')).not.toBeInTheDocument()
    expect(screen.getByText('共 1 件演示商品')).toBeInTheDocument()
  })

  it('选择规格与数量后按当前演示价格加入购物车并显示结果', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('group', { name: '选择商品规格' })).toBeInTheDocument()
    expect(screen.getByText('现货 18 份（演示库存）')).toBeInTheDocument()
    expect(screen.getByText('-18°C 冷冻保存（演示）')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /800g 分享装/ }))
    const titleRow = screen.getByRole('heading', { name: '冰鲜三文鱼中段' }).closest('.detail-title')
    expect(within(titleRow).getByText('¥398')).toBeInTheDocument()
    expect(screen.getByText('现货 7 份（演示库存）')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '增加数量' }))
    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))

    expect(screen.getByRole('status')).toHaveTextContent('已加入购物车：冰鲜三文鱼中段 · 800g 分享装 × 2，演示小计 ¥796')
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2')
  })

  it('重复加入同一规格时总数不超过演示库存', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /800g 分享装/ }))
    await user.click(screen.getByRole('button', { name: '增加数量' }))
    await user.click(screen.getByRole('button', { name: '增加数量' }))
    await user.click(screen.getByRole('button', { name: '增加数量' }))
    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    expect(screen.getByTestId('cart-count')).toHaveTextContent('4')

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))

    expect(screen.getByTestId('cart-count')).toHaveTextContent('7')
    expect(screen.getByRole('button', { name: /^加入购物车/ })).toBeDisabled()
  })

  it('零库存规格明确禁止加入购物车', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /1kg 宴客装/ }))

    expect(screen.getByText('暂无现货（演示库存）')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^加入购物车/ })).toBeDisabled()
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
  })

  it('从已滚动的分类页进入商品详情时回到页面顶部', async () => {
    const user = userEvent.setup()
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(({ top = 0 } = {}) => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: top })
    })

    render(
      <MemoryRouter initialEntries={['/products']}>
        <App />
      </MemoryRouter>,
    )
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 342 })

    await user.click(screen.getByRole('link', { name: /家庭分享三文鱼/ }))

    expect(screen.getByRole('heading', { name: '家庭分享三文鱼' })).toBeInTheDocument()
    expect(window.scrollY).toBe(0)
    scrollTo.mockRestore()
  })
})
