import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { DEMO_SESSION_STORAGE_KEY } from '../store/sessionState'

describe('礼品卡兑入与退卡链路', () => {
  it('确认全额兑入后增加演示余额、写入明细并锁定礼品卡', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /一次性全额兑入/ }))
    await user.click(screen.getByRole('button', { name: '确认演示操作' }))

    expect(screen.getByText('当前状态').closest('div')).toHaveTextContent('当前状态已兑入余额')
    expect(screen.getByText(/已全额兑入商城余额，礼品卡已失效且不可恢复/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /兑入|退卡|转赠/ })).not.toBeInTheDocument()

    const stored = JSON.parse(sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY))
    expect(stored.balance).toBe(1520)
    expect(stored.giftCards.find((card) => card.id === 'GC-DEMO-1000')).toMatchObject({
      status: 'redeemed',
      balanceDelta: 1000,
      redeemedAt: '刚刚（演示）',
    })
    expect(stored.transactions[0]).toMatchObject({
      title: '礼品卡全额兑入',
      amount: 1000,
      type: 'income',
      isDemo: true,
    })

    await user.click(screen.getByRole('link', { name: '我的' }))
    expect(screen.getByRole('heading', { name: '余额明细' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '余额明细' }).closest('section')).toHaveTextContent('+¥1000')
    expect(screen.getByText('演示账户与余额')).toBeInTheDocument()
    expect(screen.getByText('¥1520')).toBeInTheDocument()
  })

  it('申请退卡后进入审核中，按九折展示预计退款且余额不变', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /申请退卡/ }))
    const dialog = screen.getByRole('region', { name: '确认操作' })
    expect(dialog).toHaveTextContent('按卡面值 90% 预计退款')
    await user.click(within(dialog).getByRole('button', { name: '确认演示操作' }))

    expect(screen.getByText('当前状态').closest('div')).toHaveTextContent('当前状态退卡审核中')
    expect(screen.getAllByText(/按卡面值 90% 预计退款 ¥900/)).not.toHaveLength(0)
    expect(screen.queryByRole('button', { name: /兑入|退卡|转赠/ })).not.toBeInTheDocument()

    const stored = JSON.parse(sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY))
    expect(stored.balance).toBe(520)
    expect(stored.giftCards.find((card) => card.id === 'GC-DEMO-1000')).toMatchObject({
      status: 'return_pending',
      estimatedRefund: 900,
      deductionAmount: 100,
      refundRate: 0.9,
      returnPolicyVersion: 'demo-2026-08-90pct',
      reviewRequired: true,
    })
    expect(stored.transactions).toHaveLength(2)

    await user.click(screen.getByRole('link', { name: '我的' }))
    const returnSection = screen.getByRole('heading', { name: '退卡进度' }).closest('section')
    expect(returnSection).toHaveTextContent('GC-DEMO-1000')
    expect(returnSection).toHaveTextContent('预计退款 ¥900')
    expect(returnSection).toHaveTextContent('审核中（演示）')
  })
})
