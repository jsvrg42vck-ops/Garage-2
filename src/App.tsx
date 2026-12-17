import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Quote from './pages/Quote'
import Diagnostic from './pages/Diagnostic'
import Forum from './pages/Forum'
import Legal from './pages/Legal'
import Admin from './pages/Admin'
import { CartProvider } from './context/CartContext'
import { PartsProvider } from './context/PartsContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <PartsProvider>
            <CartProvider>
              <ScrollToTop />
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/boutique" element={<Shop />} />
                  <Route path="/devis" element={<Quote />} />
                  <Route path="/diagnostic" element={<Diagnostic />} />
                  <Route path="/forum" element={<Forum />} />
                  <Route path="/legal/:doc" element={<Legal />} />
                  <Route path="/admin" element={<Admin />} />
                </Routes>
              </main>
              <Footer />
            </CartProvider>
          </PartsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
