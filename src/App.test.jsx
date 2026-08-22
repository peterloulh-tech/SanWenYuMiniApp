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
})
