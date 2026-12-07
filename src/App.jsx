import { Component, Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Outlet, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import QuickView from './components/QuickView'
import Toasts from './components/Toasts'
import SpinWheel from './components/SpinWheel'
import Assistant from './components/Assistant'
import { Spinner } from './components/ui'
import Home from './pages/Home'
import CompareBar from './components/CompareBar'

const Shop = lazy(() => import('./pages/Shop'))
const Categories = lazy(() => import('./pages/Categories'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Misc = () => import('./pages/Misc')
const Wishlist = lazy(() => Misc().then((m) => ({ default: m.Wishlist })))
const Compare = lazy(() => Misc().then((m) => ({ default: m.Compare })))
const About = lazy(() => Misc().then((m) => ({ default: m.About })))
const Contact = lazy(() => Misc().then((m) => ({ default: m.Contact })))
const NotFound = lazy(() => Misc().then((m) => ({ default: m.NotFound })))
const AuthP = () => import('./pages/Auth')
const Login = lazy(() => AuthP().then((m) => ({ default: m.Login })))
const Register = lazy(() => AuthP().then((m) => ({ default: m.Register })))
const ForgotPassword = lazy(() => AuthP().then((m) => ({ default: m.ForgotPassword })))
const Acc = () => import('./pages/Account')
const AccountLayout = lazy(() => Acc().then((m) => ({ default: m.AccountLayout })))
const Profile = lazy(() => Acc().then((m) => ({ default: m.Profile })))
const Addresses = lazy(() => Acc().then((m) => ({ default: m.Addresses })))
const Rewards = lazy(() => Acc().then((m) => ({ default: m.Rewards })))
const Security = lazy(() => Acc().then((m) => ({ default: m.Security })))
const Ord = () => import('./pages/Orders')
const OrderSuccess = lazy(() => Ord().then((m) => ({ default: m.OrderSuccess })))
const OrderList = lazy(() => Ord().then((m) => ({ default: m.OrderList })))
const OrderDetail = lazy(() => Ord().then((m) => ({ default: m.OrderDetail })))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Dashboard = lazy(() => import('./admin/Dashboard'))
const AP = () => import('./admin/AdminPages')
const AProducts = lazy(() => AP().then((m) => ({ default: m.Products })))
const ACategories = lazy(() => AP().then((m) => ({ default: m.Categories })))
const AInventory = lazy(() => AP().then((m) => ({ default: m.Inventory })))
const AOrders = lazy(() => AP().then((m) => ({ default: m.Orders })))
const ACoupons = lazy(() => AP().then((m) => ({ default: m.Coupons })))
const ACustomers = lazy(() => AP().then((m) => ({ default: m.Customers })))
const AReports = lazy(() => AP().then((m) => ({ default: m.Reports })))

class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(e, info) { console.error(e, info) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-[60vh] place-items-center p-6 text-center">
        <div><p className="font-display text-3xl font-bold">Something went wrong</p><p className="mt-2 text-sm text-ink-500">{String(this.state.error.message || this.state.error)}</p>
          <button onClick={() => { this.setState({ error: null }); window.location.hash = '#/' }} className="btn-primary mt-6">Back to home</button></div>
      </div>
    )
  }
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return null
}

const Loader = () => <div className="grid min-h-[60vh] place-items-center"><Spinner className="h-8 w-8 text-brand-500" /></div>

function StoreLayout() {
  const { pathname } = useLocation()
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Navbar />
      <main id="main" className="min-h-[60vh]"><ErrorBoundary key={pathname}><Suspense fallback={<Loader />}><Outlet /></Suspense></ErrorBoundary></main>
      <Footer />
      <CartDrawer />
      <QuickView />
      <CompareBar />
      <div className={pathname.startsWith('/product/') ? 'max-lg:hidden' : ''}><SpinWheel /><Assistant /></div>
    </>
  )
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="trending" element={<Shop preset="trending" key="trending" />} />
          <Route path="deals" element={<Shop preset="deals" key="deals" />} />
          <Route path="categories" element={<Categories />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-success/:id" element={<OrderSuccess />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="compare" element={<Compare />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="account" element={<AccountLayout />}>
            <Route index element={<Profile />} />
            <Route path="orders" element={<OrderList />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="security" element={<Security />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<Suspense fallback={<Loader />}><AdminLayout /></Suspense>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AProducts />} />
          <Route path="categories" element={<ACategories />} />
          <Route path="inventory" element={<AInventory />} />
          <Route path="orders" element={<AOrders />} />
          <Route path="coupons" element={<ACoupons />} />
          <Route path="customers" element={<ACustomers />} />
          <Route path="reports" element={<AReports />} />
        </Route>
      </Routes>
      <Toasts />
    </>
  )
}
