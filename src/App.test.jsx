import { render, screen } from '@testing-library/react'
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
})
