import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import App from '../App'
import { DEMO_SESSION_STORAGE_KEY, createInitialDemoState } from '../store/sessionState'

function renderAccount(initialEntry = '/account') {
  return render(<App />, {
    wrapper: ({ children }) => <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>,
  })
}

it('账户首页展示余额、四类业务记录计数和现有页面入口', () => {
  renderAccount()

  expect(screen.getByRole('heading', { name: '我的账户' })).toBeInTheDocument()
  expect(screen.getByText('商城可用演示余额')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /订单状态.*2/ })).toHaveAttribute('href', '/orders')
  expect(screen.getByRole('link', { name: /礼品卡资产.*4/ })).toHaveAttribute('href', '/gift-cards')
  expect(screen.getByRole('link', { name: /转赠记录.*3/ })).toHaveAttribute('href', '/gift-card-transfers')
  expect(screen.getByRole('link', { name: /退卡进度.*2/ })).toHaveAttribute('href', '/account#returns')
  expect(screen.getByRole('heading', { name: '余额明细' }).closest('section')).toHaveTextContent('+¥500')
  expect(screen.getByText('本页不构成真实资产、交易、退款、物流或账户记录。')).toBeInTheDocument()
})

it('账户首页使用当前会话中的订单、卡片、转赠和退卡状态计数', () => {
  const state = createInitialDemoState()
  state.balance = 1520
  state.transactions = [{ id: 'TX-NEW', title: '礼品卡全额兑入', amount: 1000, type: 'income', date: '刚刚（演示）', isDemo: true }]
  state.orders = state.orders.slice(0, 1)
  state.giftCards = state.giftCards
    .filter((card) => ['redeemed', 'return_pending', 'returned'].includes(card.status))
    .map((card) => card.status === 'returned' ? { ...card, transferCount: 0 } : card)
  state.giftCardTransfers = state.giftCardTransfers.filter((transfer) => transfer.result === 'claimed')
  sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))

  renderAccount()

  const recordCenter = screen.getByRole('region', { name: '业务记录中心' })
  expect(within(recordCenter).getByRole('link', { name: /订单状态.*1/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /礼品卡资产.*2/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /转赠记录.*1/ })).toBeInTheDocument()
  expect(within(recordCenter).getByRole('link', { name: /退卡进度.*2/ })).toBeInTheDocument()
  expect(screen.getByText('¥1520')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '余额明细' }).closest('section')).toHaveTextContent('+¥1000')
})

it('余额明细和订单没有记录时显示明确空态', () => {
  const state = createInitialDemoState()
  state.transactions = []
  state.orders = []
  sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))

  renderAccount()

  expect(screen.getByText('暂无演示余额明细')).toBeInTheDocument()
  expect(screen.getByText('暂无演示订单')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /订单状态.*0/ })).toHaveAttribute('href', '/orders')
})

it('减少动态效果时退卡锚点使用即时滚动', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
  const originalScrollIntoView = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
  const scrollIntoView = vi.fn()

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn().mockReturnValue({ matches: true }),
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  })

  try {
    renderAccount('/account#returns')

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
  } finally {
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia)
    else delete window.matchMedia
    if (originalScrollIntoView) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoView)
    else delete HTMLElement.prototype.scrollIntoView
  }
})
