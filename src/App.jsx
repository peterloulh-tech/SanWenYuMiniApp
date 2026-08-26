import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import HomePage from './pages/HomePage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import GiftCardDetailPage from './pages/GiftCardDetailPage'
import GiftCardsPage from './pages/GiftCardsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductsPage from './pages/ProductsPage'
import AccountPage from './pages/AccountPage'
import PaymentResultPage from './pages/PaymentResultPage'
import OrderDetailPage from './pages/OrderDetailPage'
import OrdersPage from './pages/OrdersPage'
import { DemoProvider } from './store/DemoContext'

function PlaceholderPage({ title, description }) {
  return (
    <section className="page page--quiet">
      <span className="demo-pill">演示数据</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  )
}

export default function App() {
  return (
    <DemoProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:productId" element={<ProductDetailPage />} />
          <Route path="gift-cards" element={<GiftCardsPage />} />
          <Route path="gift-cards/:cardId" element={<GiftCardDetailPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="payment-result" element={<PaymentResultPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:orderId" element={<OrderDetailPage />} />
          <Route path="account" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DemoProvider>
  )
}
