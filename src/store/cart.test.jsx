import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('商品购物链路', () => {
  it('加入商品后更新购物车数量和订单金额', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1')

    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    expect(screen.getByTestId('order-total')).toHaveTextContent('¥268')
    expect(screen.getByText('金额均为演示数据')).toBeInTheDocument()
  })

  it('提交演示支付后进入结果页而不是空购物车', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('link', { name: /确认订单/ }))
    await user.click(screen.getByRole('button', { name: /提交演示支付/ }))

    expect(screen.getByRole('heading', { name: '演示支付完成' })).toBeInTheDocument()
    expect(screen.getByText(/不产生真实扣款/)).toBeInTheDocument()
  })

  it('同一浏览器会话重新挂载后保留购物车状态', async () => {
    const user = userEvent.setup()
    const firstRender = render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1')
    firstRender.unmount()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1')
  })

  it('购物车数量达到规格演示库存后禁止继续增加', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    for (let index = 1; index < 18; index += 1) {
      await user.click(screen.getByRole('button', { name: '增加数量' }))
    }
    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))

    expect(screen.getByText('500g 标准装 · 演示商品')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '增加冰鲜三文鱼中段数量' })).toBeDisabled()
    expect(screen.getByTestId('order-total')).toHaveTextContent('¥4824')
  })

  it('购物车和确认订单为每个商品规格显示商品缩略图', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(screen.getByRole('button', { name: /800g 分享装/ }))
    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))

    expect(screen.getAllByRole('img', { name: '冰鲜三文鱼中段商品展示图（演示）' })).toHaveLength(2)

    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    expect(screen.getAllByRole('img', { name: '冰鲜三文鱼中段商品展示图（演示）' })).toHaveLength(2)
  })
})
