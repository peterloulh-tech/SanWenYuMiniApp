import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'
import { DEMO_SESSION_STORAGE_KEY, createInitialDemoState } from './store/sessionState'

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

    expect(screen.getAllByText('已退卡/失效')).toHaveLength(1)
    expect(screen.getByText(/仅为终态演示/)).toBeInTheDocument()
    expect(screen.queryByText('转赠次数')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /兑入|转赠|退卡/ })).not.toBeInTheDocument()
  })

  it('我的礼品卡按四类用户状态筛选且不展示转赠次数', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    const ownedCards = within(ownedSection)

    expect(ownedCards.getAllByRole('button').map((button) => button.textContent)).toEqual([
      '未兑入1',
      '已兑入1',
      '转赠1',
      '退卡2',
    ])
    expect(ownedCards.getByText('GC-DEMO-1000')).toBeInTheDocument()
    expect(ownedCards.queryByText('GC-DEMO-0500')).not.toBeInTheDocument()
    expect(ownedCards.queryByText(/转赠\s*\d+\s*次/)).not.toBeInTheDocument()

    await user.click(ownedCards.getByRole('button', { name: '退卡 2 张' }))
    expect(ownedCards.getByText('GC-DEMO-0300')).toBeInTheDocument()
    expect(ownedCards.getByText('GC-DEMO-RETURNED')).toBeInTheDocument()
    expect(ownedCards.queryByText('GC-DEMO-1000')).not.toBeInTheDocument()
  })

  it('筛选栏已表达状态时列表卡片不重复显示状态', () => {
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const card = screen.getByText('GC-DEMO-1000').closest('a')
    expect(within(card).queryByText('未兑入')).not.toBeInTheDocument()
    expect(card).toHaveAccessibleName(/未兑入礼品卡.*¥1000.*GC-DEMO-1000/)
  })

  it('礼品卡详情卡面不重复状态并将卡号独立到右下角', () => {
    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000']}>
        <App />
      </MemoryRouter>,
    )

    const detailCard = screen.getByRole('img', { name: '鲑礼直达银色礼品卡卡面' }).closest('section')
    expect(within(detailCard).queryByText('未兑入')).not.toBeInTheDocument()
    expect(within(detailCard).getByText('¥1000')).toHaveClass('gift-card-large-value')
    expect(within(detailCard).getByText('GC-DEMO-1000')).toHaveClass('gift-card-large-id')
    expect(screen.getByText('当前状态').closest('div')).toHaveTextContent('当前状态未兑入')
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

  it('首页、我的礼品卡和礼品卡详情都展示获批的鲑礼直达卡面', () => {
    const artworkName = '鲑礼直达银色礼品卡卡面'
    const homeView = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    const homeEntry = screen.getByRole('link', { name: '进入不记名礼品卡中心' })
    expect(within(homeEntry).getByRole('img', { name: artworkName })).toBeInTheDocument()
    homeView.unmount()

    const walletView = render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    expect(within(ownedSection).getAllByRole('img', { name: artworkName })).not.toHaveLength(0)
    walletView.unmount()

    render(
      <MemoryRouter initialEntries={['/gift-cards/GC-DEMO-1000']}>
        <App />
      </MemoryRouter>,
    )

    const detailCard = screen.getByText('GC-DEMO-1000').closest('section')
    expect(within(detailCard).getByRole('img', { name: artworkName })).toBeInTheDocument()
  })

  it('首页摄影主视觉保留可访问的标题与选购入口', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    const hero = screen.getByRole('region', { name: '首页主视觉' })
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent('今晚，吃一份真正新鲜的三文鱼。')
    expect(within(hero).getByRole('link', { name: '开始选购' })).toHaveAttribute('href', '/products')
  })

  it('首页信任说明以三项服务列表提供给辅助技术', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    const services = screen.getByRole('list', { name: '服务说明' })
    expect(within(services).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '企业直营',
      '全程冷链',
      '模拟物流',
    ])
  })

  it('先选固定面值和外部渠道，再一次生成一张礼品卡', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('button', { name: /选择 ¥/ })).toHaveLength(6)
    expect(screen.getByRole('button', { name: '演示微信购买 ¥500' })).toBeInTheDocument()
    expect(screen.getByText('不可使用余额、其他礼品卡、积分或优惠券')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '选择 ¥5000' }))
    await user.click(screen.getByRole('radio', { name: '支付宝' }))
    await user.click(screen.getByRole('button', { name: '演示支付宝购买 ¥5000' }))

    const fixedSuccess = screen.getByRole('dialog', { name: '购买成功（演示）' })
    expect(fixedSuccess).toHaveTextContent('¥5000')
    expect(fixedSuccess).toHaveTextContent('已通过支付宝演示支付生成 1 张礼品卡')
    expect(fixedSuccess).toHaveTextContent('GC-NEW-6')
    await user.click(within(fixedSuccess).getByRole('button', { name: '继续选购' }))

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    expect(within(ownedSection).getByRole('button', { name: '未兑入 2 张' })).toBeInTheDocument()
    expect(within(ownedSection).getAllByText('¥5000')).toHaveLength(1)
  })

  it('购买成功弹窗限制键盘焦点并在关闭后回到购买按钮', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const purchaseButton = screen.getByRole('button', { name: '演示微信购买 ¥500' })
    await user.click(purchaseButton)

    const dialog = screen.getByRole('dialog', { name: '购买成功（演示）' })
    const continueButton = within(dialog).getByRole('button', { name: '继续选购' })
    const walletButton = within(dialog).getByRole('button', { name: '查看我的礼品卡' })
    expect(continueButton).toHaveFocus()

    await user.tab({ shift: true })
    expect(walletButton).toHaveFocus()
    await user.tab()
    expect(continueButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: '购买成功（演示）' })).not.toBeInTheDocument()
    expect(purchaseButton).toHaveFocus()
  })

  it('自定义金额验证通过后复用单一购买动作', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const customInput = screen.getByLabelText('自定义金额（元）')
    await user.type(customInput, '12.5')
    await user.click(screen.getByRole('button', { name: /演示微信购买/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('请输入大于 0 的整数金额')

    await user.clear(customInput)
    await user.type(customInput, '9999999999999999')
    await user.click(screen.getByRole('button', { name: /演示微信购买/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('金额超出演示安全范围')

    await user.clear(customInput)
    await user.type(customInput, '1234')
    expect(screen.getByText('已选：¥1234 · 单张礼品卡')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '演示微信购买 ¥1234' }))

    const customSuccess = screen.getByRole('dialog', { name: '购买成功（演示）' })
    expect(customSuccess).toHaveTextContent('¥1234')
    await user.click(within(customSuccess).getByRole('button', { name: '查看我的礼品卡' }))

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    expect(within(ownedSection).getAllByText('¥1234')).toHaveLength(1)
  })

  it('合法的最大自定义金额在弹窗、卡包和详情中使用长金额样式', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const maximumAmount = '90071992547409'
    await user.type(screen.getByLabelText('自定义金额（元）'), maximumAmount)
    await user.click(screen.getByRole('button', { name: `演示微信购买 ¥${maximumAmount}` }))

    const dialog = screen.getByRole('dialog', { name: '购买成功（演示）' })
    expect(within(dialog).getByText(`¥${maximumAmount}`)).toHaveClass('is-long-amount')
    await user.click(within(dialog).getByRole('button', { name: '查看我的礼品卡' }))

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    const newCard = within(ownedSection).getByRole('link', { name: new RegExp(`金额 ¥${maximumAmount}`) })
    expect(within(newCard).getByText(`¥${maximumAmount}`)).toHaveClass('is-long-amount')
    await user.click(newCard)

    expect(screen.getByText(`¥${maximumAmount}`)).toHaveClass('is-long-amount')
  })

  it('礼品卡筛选无结果时给出对应空态和返回选购入口', async () => {
    const state = createInitialDemoState()
    state.giftCards = state.giftCards.filter((card) => card.status !== 'transfer_pending')
    state.giftCardTransfers = state.giftCardTransfers.filter((transfer) => transfer.result !== 'pending')
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))

    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    await user.click(within(ownedSection).getByRole('button', { name: '转赠 0 张' }))

    expect(within(ownedSection).getByText('暂无转赠中的礼品卡')).toBeInTheDocument()
    expect(within(ownedSection).getByRole('button', { name: '返回选择礼品卡' })).toBeInTheDocument()
  })
})
