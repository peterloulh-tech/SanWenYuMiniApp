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

  it('购物车商品可通过明确的删除操作移除', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('button', { name: '删除冰鲜三文鱼中段，规格 500g 标准装' }))

    expect(screen.getByRole('heading', { name: '购物车还是空的' })).toBeInTheDocument()
  })

  it('购物车明确展示商品金额、演示运费和合计', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))

    const summary = screen.getByRole('region', { name: '订单汇总' })
    expect(summary).toHaveTextContent('商品金额¥268.00')
    expect(summary).toHaveTextContent('运费（演示）¥0.00')
    expect(summary).toHaveTextContent('合计¥268.00')
  })

  it('余额足够时结算页只展示有效的全额支付方案', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    expect(screen.getByRole('radio', { name: /全额余额支付/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /全额微信支付/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /全额支付宝支付/ })).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /余额 \+ 微信补差/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /余额 \+ 支付宝补差/ })).not.toBeInTheDocument()
  })

  it('确认订单页明确展示商品金额、演示运费和合计', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    const summary = screen.getByRole('region', { name: '金额汇总' })
    expect(summary).toHaveTextContent('商品金额¥268.00')
    expect(summary).toHaveTextContent('运费（演示）¥0.00')
    expect(summary).toHaveTextContent('演示订单合计¥268.00')
  })

  it('商品结算页明确说明礼品卡不能直接支付', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    expect(screen.getByText('礼品卡不能直接支付商品')).toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /礼品卡/ })).not.toBeInTheDocument()
  })

  it('结算页随选中方式展示精确到分的演示金额拆分', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/salmon-portion']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /^加入购物车/ }))
    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: /购物车/ }))
    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    const split = screen.getByRole('region', { name: '本次金额拆分' })
    expect(split).toHaveTextContent('演示余额¥268.00')
    expect(split).toHaveTextContent('外部渠道演示¥0.00')
    expect(split).toHaveTextContent('合计¥268.00')

    await user.click(screen.getByRole('radio', { name: /全额微信支付/ }))
    expect(split).toHaveTextContent('演示余额¥0.00')
    expect(split).toHaveTextContent('外部渠道演示¥268.00')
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
    expect(screen.getByRole('region', { name: '支付构成' })).toHaveTextContent('演示余额¥268.00')
    await user.click(screen.getByRole('link', { name: /查看订单详情/ }))

    expect(screen.getByRole('heading', { name: '订单详情' })).toBeInTheDocument()
    expect(screen.getByText('DEMO-2026082203 · 刚刚（演示）')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: '企业直营商品' })).toHaveTextContent('冰鲜三文鱼中段500g 标准装 × 1¥268.00')
    expect(screen.getByRole('region', { name: '支付构成' })).toHaveTextContent('订单合计¥268.00')
    expect(screen.getByRole('region', { name: '模拟物流' })).toHaveTextContent('订单已创建，等待模拟发货')

    await user.click(screen.getAllByRole('link', { name: '返回订单列表' })[0])
    expect(screen.getByRole('link', { name: /查看订单 DEMO-2026082203/ })).toBeInTheDocument()
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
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
    expect(screen.getByRole('button', { name: '删除冰鲜三文鱼中段，规格 500g 标准装' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '删除冰鲜三文鱼中段，规格 800g 分享装' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /确认订单/ }))

    expect(screen.getAllByRole('img', { name: '冰鲜三文鱼中段商品展示图（演示）' })).toHaveLength(2)
  })
})
