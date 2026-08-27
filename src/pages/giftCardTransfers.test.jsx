import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { DEMO_SESSION_STORAGE_KEY } from '../store/sessionState'

describe('礼品卡转赠链路', () => {
  it('当前账户与固定演示收礼账户在跨页展示中保持区分', () => {
    const accountView = render(
      <MemoryRouter initialEntries={['/account']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText('晚上好，当前演示账户')).toBeInTheDocument()
    accountView.unmount()

    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000/transfer']}>
        <App />
      </MemoryRouter>,
    )
    const actors = screen.getByLabelText('演示转赠双方')
    expect(within(actors).getByText('当前演示账户')).toBeInTheDocument()
    expect(within(actors).getByText('演示账户 A')).toBeInTheDocument()
  })

  it('从未兑入卡详情确认转赠，再以演示收礼人视角领取', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: '转赠此卡' }))
    expect(screen.getByRole('heading', { name: '确认转赠礼品卡' })).toBeInTheDocument()
    expect(screen.getByText('当前演示账户')).toBeInTheDocument()
    expect(screen.getByText('演示账户 A')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '确认发起转赠' }))
    expect(screen.getByRole('heading', { name: '平台内分享结果' })).toBeInTheDocument()
    expect(screen.getByText('等待演示账户 A 领取')).toBeInTheDocument()
    expect(screen.getByText(/待领取期间不能兑入、退卡或再次转赠/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '模拟收礼人打开' }))
    expect(screen.getByRole('heading', { name: '领取礼品卡（演示）' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '确认领取' }))

    expect(screen.getByRole('heading', { name: '领取成功' })).toBeInTheDocument()
    expect(screen.getByText('GC-DEMO-1000')).toBeInTheDocument()
    expect(screen.getByText(/仍为未兑入状态/)).toBeInTheDocument()
    expect(screen.queryByText(/https?:\/\//)).not.toBeInTheDocument()
    expect(screen.queryByText(/\u8f6c赠\s*\d+\s*次/)).not.toBeInTheDocument()

    await waitFor(() => {
      const stored = JSON.parse(sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY))
      expect(stored.giftCards.find((card) => card.id === 'GC-DEMO-1000')).toMatchObject({
        status: 'unredeemed',
        associatedAccount: '演示账户 A',
      })
      expect(stored.giftCardTransfers[0]).toMatchObject({
        cardId: 'GC-DEMO-1000',
        result: 'claimed',
      })
    })
  })

  it('发起方可在领取前二次确认撤回，且不能再领取', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-0200/share']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: '撤回转赠' }))
    const confirmation = screen.getByRole('region', { name: '确认撤回转赠' })
    expect(confirmation).toHaveTextContent('撤回后礼品卡恢复为未兑入')
    await user.click(within(confirmation).getByRole('button', { name: '确认撤回' }))

    expect(screen.getByRole('heading', { name: '转赠已撤回' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: '模拟收礼人打开' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '查看礼品卡详情' })).toBeInTheDocument()

    await waitFor(() => {
      const stored = JSON.parse(sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY))
      expect(stored.giftCards.find((card) => card.id === 'GC-DEMO-0200')).toMatchObject({
        status: 'unredeemed',
        associatedAccount: null,
      })
      expect(stored.giftCardTransfers.find((transfer) => transfer.id === 'GCT-DEMO-PENDING'))
        .toMatchObject({ result: 'revoked' })
    })
  })

  it('转赠中详情只提供分享结果入口，卡包可进入独立转赠记录', async () => {
    const pendingView = render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-0200']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: '查看分享结果' })).toHaveAttribute(
      'href',
      '/gift-cards/GC-DEMO-0200/share',
    )
    expect(screen.queryByRole('button', { name: '模拟领取礼品卡' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /兑入|退卡|转赠此卡/ })).not.toBeInTheDocument()
    pendingView.unmount()

    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole('link', { name: '查看转赠记录' }))

    expect(screen.getByRole('heading', { name: '转赠记录' })).toBeInTheDocument()
    expect(screen.getByText('待领取')).toBeInTheDocument()
    expect(screen.getByText('已领取')).toBeInTheDocument()
    expect(screen.getByText('已撤回')).toBeInTheDocument()
    expect(screen.getAllByText('演示账户 A')).toHaveLength(3)
    expect(screen.queryByText(/\u8f6c赠\s*\d+\s*次/)).not.toBeInTheDocument()
  })
})
