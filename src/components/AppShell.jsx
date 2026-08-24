import { FishSymbol, Gift, Home, LayoutGrid, ShieldCheck, ShoppingBag, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useDemo } from '../store/DemoContext'

const navigation = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/products', label: '分类', icon: LayoutGrid },
  { to: '/gift-cards', label: '礼品卡', icon: Gift },
  { to: '/cart', label: '购物车', icon: ShoppingBag },
  { to: '/account', label: '我的', icon: UserRound },
]

export default function AppShell() {
  const { cartCount } = useDemo()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <div className="app-stage">
      <div className="app-shell">
        <header className="topbar">
          <a className="brand-lockup" href="#/" aria-label="鲑礼直达首页">
            <span className="brand-mark" aria-hidden="true"><FishSymbol /></span>
            <strong>鲑礼直达</strong>
            <span className="enterprise-badge"><ShieldCheck aria-hidden="true" />企业直营</span>
          </a>
          <span className="demo-pill">演示数据</span>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <nav className="bottom-nav" aria-label="主导航">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'nav-item is-active' : 'nav-item')}>
              <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {label === '购物车' && cartCount > 0 && <b data-testid="cart-count">{cartCount}</b>}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
