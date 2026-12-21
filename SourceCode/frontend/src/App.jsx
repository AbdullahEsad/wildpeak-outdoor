import { Route, Routes, useLocation } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import Navbar from './components/Navbar.jsx';
import Logo from './components/Logo.jsx';
import { RequireAdmin, RequireAuth } from './components/ProtectedRoute.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import MyQuestionsPage from './pages/MyQuestionsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  // Ana sayfa tam genişlik karşılama alanı kullanır; diğer sayfalar ortalanmış kapsayıcıda durur.
  const isHome = useLocation().pathname === '/';
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Container component="main" maxWidth={isHome ? false : 'lg'} disableGutters={isHome} sx={{ py: isHome ? 0 : 4, flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <CheckoutPage />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <OrdersPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-questions"
            element={
              <RequireAuth>
                <MyQuestionsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminPage />
              </RequireAdmin>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
      <Box component="footer" sx={{ bgcolor: 'primary.main', color: '#F7F5F0', py: 3, mt: 4 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Logo size={28} />
            <Typography sx={{ fontWeight: 700, color: '#F7F5F0' }}>WildPeak Outdoor</Typography>
          </Box>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Kamp malzemeleri · Web Tasarımı ve Programlama dersi projesi
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
