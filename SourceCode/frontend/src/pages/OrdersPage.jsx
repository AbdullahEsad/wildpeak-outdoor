import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLongOutlined';
import api, { errorMessage } from '../api/client.js';
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from '../utils/format.js';

const PAYMENT_LABELS = { CARD: 'Kredi / banka kartı', CASH_ON_DELIVERY: 'Kapıda nakit ödeme' };

/** İşlem geçmişi: her geçmiş alışveriş; tarih, durum, toplam ve ürünleriyle. */
export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/my')
      .then(({ data }) => setOrders(data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <CircularProgress aria-label="Siparişler yükleniyor" />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Siparişlerim
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Geçmiş alışverişlerin, en yeniden en eskiye.
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {!error && orders.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
          <ReceiptLongIcon sx={{ fontSize: 64 }} />
          <Typography variant="h6" gutterBottom>
            Henüz bir alışveriş yapmadın
          </Typography>
          <Button component={RouterLink} to="/" variant="contained" color="secondary">
            Ürünlere göz at
          </Button>
        </Box>
      )}

      {orders.map((order, index) => (
        <Accordion key={order.id} defaultExpanded={index === 0} variant="outlined" disableGutters sx={{ mb: 1.5, '&:before': { display: 'none' }, borderRadius: 3 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`order-${order.id}-content`} id={`order-${order.id}-header`}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', width: '100%', pr: 1 }}>
              <Box sx={{ flexGrow: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>Sipariş #{order.id}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(order.createdAt)}
                </Typography>
              </Box>
              <Chip size="small" color="success" variant="outlined" label={ORDER_STATUS_LABELS[order.status] || order.status} />
              <Typography sx={{ fontWeight: 700 }}>{formatPrice(order.totalAmount)}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ overflowX: 'auto' }}>
            {(order.paymentMethod || order.shippingAddress) && (
              <Box sx={{ mb: 2, display: 'grid', gap: 0.5 }}>
                {order.paymentMethod && (
                  <Typography variant="body2">
                    <strong>Ödeme:</strong> {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
                    {order.paymentMethod === 'CARD' && order.installments > 1
                      ? ` · ${order.installments} taksit (${order.installments} x ${formatPrice(order.totalAmount / order.installments)})`
                      : order.paymentMethod === 'CARD'
                        ? ' · Peşin'
                        : ''}
                  </Typography>
                )}
                {order.shippingAddress && (
                  <Typography variant="body2">
                    <strong>Teslimat:</strong> {order.shippingAddress}, {order.shippingCity}
                    {order.phoneNumber ? ` · Tel: ${order.phoneNumber}` : ''}
                  </Typography>
                )}
              </Box>
            )}
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ürün</TableCell>
                  <TableCell align="right">Adet</TableCell>
                  <TableCell align="right">Birim fiyat</TableCell>
                  <TableCell align="right">Ara toplam</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={`${order.id}-${item.productId}`}>
                    <TableCell>
                      <Link component={RouterLink} to={`/products/${item.productId}`} underline="hover">
                        {item.productName}
                      </Link>
                    </TableCell>
                    <TableCell align="right">{item.quantity}</TableCell>
                    <TableCell align="right">{formatPrice(item.unitPrice)}</TableCell>
                    <TableCell align="right">{formatPrice(item.lineTotal)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}
