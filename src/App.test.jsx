import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('应用框架', () => {
  it('展示五栏主导航和演示数据标识', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('navigation')).toHaveTextContent('首页分类礼品卡购物车我的')
    expect(screen.getByText('演示数据')).toBeInTheDocument()
  })

  it('已退卡或失效终态只读且不再提供礼品卡操作', () => {
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-RETURNED']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getAllByText('已退卡/失效')).toHaveLength(2)
    expect(screen.getByText(/仅为终态演示/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /兑入|转赠|退卡/ })).not.toBeInTheDocument()
  })

  it('首页保留商品与不记名礼品卡两条核心入口', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: '开始选购' })).toHaveAttribute('href', '/products')
    expect(screen.getByRole('link', { name: '进入不记名礼品卡中心' })).toHaveAttribute('href', '/gift-cards')
    expect(screen.getByText('200、500、1000、2000、3000、5000 元')).toBeInTheDocument()
    expect(screen.getByText('支持自定义正整数金额')).toBeInTheDocument()
  })

  it('固定大额档位与自定义正整数都只生成一张礼品卡', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const fixedOption = screen.getByText('¥5000').closest('article')
    await user.click(within(fixedOption).getByRole('button', { name: '演示现金购买' }))
    expect(screen.getByRole('status')).toHaveTextContent('面值 ¥5000')

    const customInput = screen.getByLabelText('自定义金额（元）')
    await user.type(customInput, '12.5')
    await user.click(screen.getByRole('button', { name: '演示现金购买自定义卡' }))
    expect(screen.getByRole('alert')).toHaveTextContent('请输入大于 0 的整数金额')

    await user.clear(customInput)
    await user.type(customInput, '9999999999999999')
    await user.click(screen.getByRole('button', { name: '演示现金购买自定义卡' }))
    expect(screen.getByRole('alert')).toHaveTextContent('金额超出演示安全范围')

    await user.clear(customInput)
    await user.type(customInput, '1234')
    await user.click(screen.getByRole('button', { name: '演示现金购买自定义卡' }))
    expect(screen.getByRole('status')).toHaveTextContent('面值 ¥1234')
    expect(screen.getAllByText('¥1234')).toHaveLength(1)
  })
})
