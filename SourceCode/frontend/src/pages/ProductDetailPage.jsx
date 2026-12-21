import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import api, { errorMessage } from '../api/client.js';
import ProductImage from '../components/ProductImage.jsx';
import ProductQuestions from '../components/ProductQuestions.jsx';
import StockChip from '../components/StockChip.jsx';
import { formatPrice } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const notify = useNotify();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setQuantity(1);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <CircularProgress aria-label="Ürün yükleniyor" />
      </Box>
    );
  }
  if (error || !product) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Ürün bulunamadı'}
        </Alert>
        <Button component={RouterLink} to="/" variant="outlined">
          Ürünlere dön
        </Button>
      </Box>
    );
  }

  const soldOut = product.stockQuantity <= 0;

  const handleQuantity = (value) => {
    const n = Number.isNaN(value) ? 1 : value;
    setQuantity(Math.max(1, Math.min(n, product.stockQuantity)));
  };

  const handleAdd = () => {
    addItem(product, quantity);
    notify(`${quantity} adet "${product.name}" sepete eklendi`);
  };

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Ürünler
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: 4 }}>
            <ProductImage src={product.imageUrl} alt={product.name} category={product.category} height={380} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          {product.category && <Chip label={product.category} size="small" variant="outlined" sx={{ mb: 1 }} />}
          <Typography variant="h4" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="h4" sx={{ mb: 2, color: 'text.primary' }}>
            {formatPrice(product.price)}
          </Typography>
          <Box sx={{ mb: 2 }}>
            <StockChip stock={product.stockQuantity} size="medium" />
          </Box>
          <Typography color="text.secondary" sx={{ mb: 3, whiteSpace: 'pre-line' }}>
            {product.description || 'Bu ürün için açıklama eklenmemiş.'}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton aria-label="Adedi azalt" onClick={() => handleQuantity(quantity - 1)} disabled={soldOut || quantity <= 1}>
                <RemoveIcon />
              </IconButton>
              <TextField
                value={quantity}
                onChange={(e) => handleQuantity(parseInt(e.target.value, 10))}
                disabled={soldOut}
                inputProps={{ 'aria-label': 'Adet', style: { textAlign: 'center', width: 48 }, inputMode: 'numeric' }}
              />
              <IconButton
                aria-label="Adedi artır"
                onClick={() => handleQuantity(quantity + 1)}
                disabled={soldOut || quantity >= product.stockQuantity}
              >
                <AddIcon />
              </IconButton>
            </Box>
            <Button size="large" variant="contained" color="secondary" startIcon={<AddShoppingCartIcon />} disabled={soldOut} onClick={handleAdd}>
              {soldOut ? 'Stokta yok' : 'Sepete Ekle'}
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 5 }} />
      <ProductQuestions productId={product.id} />
    </Box>
  );
}
