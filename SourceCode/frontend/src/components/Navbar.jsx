import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCartOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircleOutlined';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import Logo from './Logo.jsx';

const CREAM = '#F7F5F0';

export default function Navbar() {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const links = [
    { label: 'Ürünler', to: '/' },
    ...(isLoggedIn
      ? [
          { label: 'Siparişlerim', to: '/orders' },
          { label: 'Sorularım', to: '/my-questions' },
        ]
      : []),
    ...(isAdmin ? [{ label: 'Yönetim', to: '/admin' }] : []),
  ];

  const isActive = (to) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));

  const handleLogout = () => {
    logout();
    setMenuAnchor(null);
    navigate('/');
  };

  return (
    <AppBar position="sticky" color="primary" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          {/* Mobil menü */}
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Menüyü aç"
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            <MenuIcon />
          </IconButton>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => setMenuAnchor(null)}>
            {links.map((l) => (
              <MenuItem key={l.to} component={RouterLink} to={l.to} selected={isActive(l.to)} onClick={() => setMenuAnchor(null)}>
                {l.label}
              </MenuItem>
            ))}
            {isLoggedIn && <MenuItem onClick={handleLogout}>Çıkış yap</MenuItem>}
          </Menu>

          <Box
            component={RouterLink}
            to="/"
            aria-label="WildPeak Outdoor ana sayfa"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: CREAM, textDecoration: 'none', mr: 2 }}
          >
            <Logo size={34} />
            <Typography
              variant="h6"
              component="span"
              sx={{ fontWeight: 800, color: CREAM, letterSpacing: '0.02em', display: { xs: 'none', sm: 'inline' } }}
            >
              WILDPEAK <Box component="span" sx={{ fontWeight: 600, opacity: 0.85 }}>OUTDOOR</Box>
            </Typography>
          </Box>

          {/* Masaüstü bağlantıları */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1 }}>
            {links.map((l) => (
              <Button
                key={l.to}
                component={RouterLink}
                to={l.to}
                color="inherit"
                sx={{
                  borderRadius: 0,
                  fontWeight: isActive(l.to) ? 700 : 500,
                  opacity: isActive(l.to) ? 1 : 0.85,
                  borderBottom: '3px solid',
                  borderColor: isActive(l.to) ? 'secondary.main' : 'transparent',
                }}
              >
                {l.label}
              </Button>
            ))}
          </Box>
          <Box sx={{ flexGrow: { xs: 1, md: 0 } }} />

          <Tooltip title="Sepetim">
            <IconButton component={RouterLink} to="/cart" color="inherit" aria-label={`Sepetim, ${count} ürün`}>
              <Badge badgeContent={count} color="secondary">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {isLoggedIn ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5, opacity: 0.9 }}>
                <AccountCircleIcon fontSize="small" />
                <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>
                  {user.fullName}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                color="inherit"
                onClick={handleLogout}
                sx={{ display: { xs: 'none', md: 'inline-flex' }, borderColor: 'rgba(247,245,240,.5)' }}
              >
                Çıkış yap
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button component={RouterLink} to="/login" size="small" color="inherit">
                Giriş yap
              </Button>
              <Button component={RouterLink} to="/register" variant="contained" color="secondary" size="small">
                Kayıt ol
              </Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
