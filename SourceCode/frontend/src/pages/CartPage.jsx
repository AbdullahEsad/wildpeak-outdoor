import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCartOutlined';
import ProductImage from '../components/ProductImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';

export default function CartPage() {
  const { items, setQuantity, removeItem, clear, total, count } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const checkout = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
        <RemoveShoppingCartIcon sx={{ fontSize: 64 }} />
        <Typography variant="h5" gutterBottom>
          Sepetin boş
        </Typography>
        <Button component={RouterLink} to="/" variant="contained" color="secondary">
          Alışverişe başla
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Alışveriş sepeti
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Stack spacing={2}>
            {items.map(({ product, quantity }) => (
              <Paper key={product.id} variant="outlined" sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', borderRadius: 3 }}>
                <Box sx={{ width: 90, borderRadius: 2, overflow: 'hidden', flexShrink: 0 }}>
                  <ProductImage src={product.imageUrl} alt={product.name} category={product.category} height={70} />
                </Box>
                <Box sx={{ flexGrow: 1, minWidth: 140 }}>
                  <Typography
                    component={RouterLink}
                    to={`/products/${product.id}`}
                    sx={{ fontWeight: 600, color: 'text.primary', textDecoration: 'none' }}
                  >
                    {product.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatPrice(product.price)} / adet
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <IconButton size="small" aria-label={`${product.name} adedini azalt`} onClick={() => setQuantity(product.id, quantity - 1)} disabled={quantity <= 1}>
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <TextField
                    value={quantity}
                    onChange={(e) => setQuantity(product.id, parseInt(e.target.value, 10) || 1)}
                    inputProps={{ 'aria-label': `${product.name} adedi`, style: { textAlign: 'center', width: 36 }, inputMode: 'numeric' }}
                  />
                  <IconButton size="small" aria-label={`${product.name} adedini artır`} onClick={() => setQuantity(product.id, quantity + 1)} disabled={quantity >= product.stockQuantity}>
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Typography sx={{ fontWeight: 700, minWidth: 100, textAlign: 'right' }}>
                  {formatPrice(quantity * Number(product.price))}
                </Typography>
                <IconButton aria-label={`${product.name} ürününü sepetten çıkar`} onClick={() => removeItem(product.id)}>
                  <DeleteOutlineIcon />
                </IconButton>
              </Paper>
            ))}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, position: { md: 'sticky' }, top: { md: 88 } }}>
            <Typography variant="h6" gutterBottom>
              Sipariş özeti
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography color="text.secondary">Ürün adedi</Typography>
              <Typography>{count}</Typography>
            </Box>
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Toplam</Typography>
              <Typography variant="h6" sx={{ color: 'text.primary' }}>
                {formatPrice(total)}
              </Typography>
            </Box>
            <Button
              fullWidth
              size="large"
              variant="contained"
              color="secondary"
              onClick={checkout}
            >
              {isLoggedIn ? 'Ödemeye geç' : 'Sipariş için giriş yap'}
            </Button>
            <Button fullWidth color="inherit" onClick={clear} sx={{ mt: 1 }}>
              Sepeti boşalt
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
