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

  it('固定大额档位与自定义正整数都只生成一张礼品卡', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/gift-cards']}>
        <App />
      </MemoryRouter>,
    )

    const fixedOption = screen.getByText('¥5000').closest('article')
    await user.click(within(fixedOption).getByRole('button', { name: '演示现金购买' }))
    const fixedSuccess = screen.getByRole('dialog', { name: '购买成功' })
    expect(fixedSuccess).toHaveTextContent('¥5000')
    expect(fixedSuccess).toHaveTextContent('鲜味已备好，开始您的海鲜大餐吧。')
    await user.click(within(fixedSuccess).getByRole('button', { name: '继续选购' }))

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
    const customSuccess = screen.getByRole('dialog', { name: '购买成功' })
    expect(customSuccess).toHaveTextContent('¥1234')
    await user.click(within(customSuccess).getByRole('button', { name: '查看我的礼品卡' }))

    const ownedSection = screen.getByRole('heading', { name: '我的礼品卡' }).closest('section')
    expect(within(ownedSection).getAllByText('¥1234')).toHaveLength(1)
  })
})
