import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActions, CardContent, Chip, Typography } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ProductImage from './ProductImage.jsx';
import StockChip from './StockChip.jsx';
import { formatPrice } from '../utils/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const notify = useNotify();
  const soldOut = product.stockQuantity <= 0;

  const handleAdd = () => {
    addItem(product, 1);
    notify(`"${product.name}" sepete eklendi`);
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow .2s, transform .2s',
        '&:hover': { boxShadow: '0 8px 24px rgba(27, 67, 50, 0.14)', transform: 'translateY(-2px)' },
      }}
    >
      <Box component={RouterLink} to={`/products/${product.id}`} aria-label={`${product.name} ürününü incele`} sx={{ display: 'block' }}>
        <ProductImage src={product.imageUrl} alt={product.name} category={product.category} />
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, gap: 1, flexWrap: 'wrap' }}>
          {product.category ? <Chip size="small" variant="outlined" label={product.category} /> : <span />}
          <StockChip stock={product.stockQuantity} />
        </Box>
        <Typography
          variant="subtitle1"
          component={RouterLink}
          to={`/products/${product.id}`}
          sx={{ fontWeight: 700, color: 'text.primary', textDecoration: 'none', lineHeight: 1.3, display: 'block', '&:hover': { color: 'primary.main' } }}
        >
          {product.name}
        </Typography>
        <Typography variant="h6" sx={{ mt: 1, color: 'text.primary' }}>
          {formatPrice(product.price)}
        </Typography>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, pt: 0, gap: 1 }}>
        <Button component={RouterLink} to={`/products/${product.id}`} size="small" variant="outlined" color="primary" sx={{ flex: 1 }}>
          Detaylar
        </Button>
        <Button
          size="small"
          variant="contained"
          color="secondary"
          startIcon={<AddShoppingCartIcon />}
          disabled={soldOut}
          onClick={handleAdd}
          sx={{ flex: 1.3 }}
        >
          {soldOut ? 'Tükendi' : 'Sepete Ekle'}
        </Button>
      </CardActions>
    </Card>
  );
}
