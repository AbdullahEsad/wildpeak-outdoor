import { Chip } from '@mui/material';
import { colors } from '../theme.js';

/** Renk + yazı birlikte: müşteri ürünün satın alınabilir olup olmadığını yalnızca renkten anlamaz. */
export default function StockChip({ stock, size = 'small' }) {
  if (stock <= 0) return <Chip size={size} label="Stokta Yok" color="error" variant="outlined" />;
  if (stock <= 5) return <Chip size={size} label={`Son ${stock} ürün`} color="warning" variant="outlined" />;
  return (
    <Chip
      size={size}
      label="Stokta Var"
      sx={{ bgcolor: colors.sage, color: colors.pine, border: '1px solid #CFE5D8' }}
    />
  );
}
