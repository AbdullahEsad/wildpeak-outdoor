import { useMemo, useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import api, { errorMessage } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { formatPrice } from '../utils/format.js';
import { colors } from '../theme.js';

const INSTALLMENT_OPTIONS = [1, 2, 3, 6, 9];

const digitsOnly = (value) => value.replace(/\D/g, '');

/** 4'erli gruplar: 1234 5678 ... */
const formatCardNumber = (value) => digitsOnly(value).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

const formatExpiry = (value) => {
  const d = digitsOnly(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function expiryValid(value) {
  const m = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

/**
 * Ödeme sayfası: teslimat bilgisi, ödeme yöntemi ve taksit.
 * Kart alanları yalnızca tarayıcıda doğrulanır; kart numarası, tarih ve CVV sunucuya GÖNDERİLMEZ
 * ve hiçbir yerde saklanmaz. Sunucuya yalnızca ödeme yöntemi ve taksit sayısı gider.
 */
export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const notify = useNotify();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shippingAddress: '',
    shippingCity: '',
    phoneNumber: '',
    paymentMethod: 'CARD',
    installments: 1,
    cardHolder: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });
  const [touched, setTouched] = useState({});
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const isCard = form.paymentMethod === 'CARD';
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setFormatted = (field, fn) => (e) => setForm((f) => ({ ...f, [field]: fn(e.target.value) }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const errors = useMemo(() => {
    const e = {
      shippingAddress: form.shippingAddress.trim().length < 10 ? 'Adres en az 10 karakter olmalı' : '',
      shippingCity: !form.shippingCity.trim() ? 'Şehir gerekli' : '',
      phoneNumber: !/^[0-9]{10,11}$/.test(form.phoneNumber) ? 'Telefon 10 ya da 11 haneli olmalı (örn. 05321234567)' : '',
    };
    if (isCard) {
      e.cardHolder = form.cardHolder.trim().length < 3 ? 'Kart üzerindeki ismi yaz' : '';
      e.cardNumber = digitsOnly(form.cardNumber).length < 15 ? 'Kart numarası 16 haneli olmalı' : '';
      e.cardExpiry = !expiryValid(form.cardExpiry) ? 'Son kullanma tarihi AA/YY biçiminde ve geçmemiş olmalı' : '';
      e.cardCvv = !/^[0-9]{3,4}$/.test(form.cardCvv) ? 'CVV 3 ya da 4 haneli olmalı' : '';
    }
    return e;
  }, [form, isCard]);

  const shown = (field) => (touched[field] ? errors[field] || '' : '');

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    const allTouched = Object.fromEntries(Object.keys(errors).map((k) => [k, true]));
    setTouched(allTouched);
    if (Object.values(errors).some(Boolean)) return;

    setPlacing(true);
    setError('');
    try {
      // Kart bilgileri bilerek gönderilmiyor.
      await api.post('/orders', {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        shippingAddress: form.shippingAddress.trim(),
        shippingCity: form.shippingCity.trim(),
        phoneNumber: form.phoneNumber,
        paymentMethod: form.paymentMethod,
        installments: isCard ? Number(form.installments) : 1,
      });
      clear();
      notify('Siparişin alındı. Teşekkürler!');
      navigate('/orders');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <Typography variant="h4" gutterBottom>
        Ödeme
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            {/* Teslimat */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocalShippingOutlinedIcon color="primary" />
                <Typography variant="h6">Teslimat bilgileri</Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Açık adres"
                    value={form.shippingAddress}
                    onChange={set('shippingAddress')}
                    onBlur={blur('shippingAddress')}
                    error={!!shown('shippingAddress')}
                    helperText={shown('shippingAddress') || 'Mahalle, cadde, sokak, bina ve daire no'}
                    multiline
                    minRows={2}
                    fullWidth
                    autoComplete="street-address"
                    inputProps={{ maxLength: 300 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Şehir"
                    value={form.shippingCity}
                    onChange={set('shippingCity')}
                    onBlur={blur('shippingCity')}
                    error={!!shown('shippingCity')}
                    helperText={shown('shippingCity')}
                    fullWidth
                    autoComplete="address-level1"
                    inputProps={{ maxLength: 80 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Telefon"
                    value={form.phoneNumber}
                    onChange={setFormatted('phoneNumber', (v) => digitsOnly(v).slice(0, 11))}
                    onBlur={blur('phoneNumber')}
                    error={!!shown('phoneNumber')}
                    helperText={shown('phoneNumber') || 'Kargo firmasının ulaşabilmesi için'}
                    fullWidth
                    autoComplete="tel"
                    inputProps={{ inputMode: 'numeric' }}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Ödeme */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <PaymentsOutlinedIcon color="primary" />
                <Typography variant="h6">Ödeme yöntemi</Typography>
              </Box>
              <RadioGroup
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value, installments: 1 }))}
                aria-label="Ödeme yöntemi"
              >
                <FormControlLabel value="CARD" control={<Radio color="secondary" />} label="Kredi / banka kartı (taksit seçenekli)" />
                <FormControlLabel value="CASH_ON_DELIVERY" control={<Radio color="secondary" />} label="Kapıda nakit ödeme" />
              </RadioGroup>

              {isCard ? (
                <Box sx={{ mt: 2 }}>
                  <Alert icon={<LockOutlinedIcon fontSize="inherit" />} severity="info" sx={{ mb: 2, bgcolor: colors.sage }}>
                    Demo ödeme: kart bilgileri yalnızca bu sayfada kontrol edilir, sunucuya gönderilmez ve saklanmaz.
                  </Alert>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        label="Kart üzerindeki isim"
                        value={form.cardHolder}
                        onChange={set('cardHolder')}
                        onBlur={blur('cardHolder')}
                        error={!!shown('cardHolder')}
                        helperText={shown('cardHolder')}
                        fullWidth
                        autoComplete="cc-name"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Kart numarası"
                        value={form.cardNumber}
                        onChange={setFormatted('cardNumber', formatCardNumber)}
                        onBlur={blur('cardNumber')}
                        error={!!shown('cardNumber')}
                        helperText={shown('cardNumber') || 'Demo olduğu için 16 haneli herhangi bir numara olur'}
                        fullWidth
                        autoComplete="cc-number"
                        InputProps={{ startAdornment: <CreditCardIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
                        inputProps={{ inputMode: 'numeric' }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="Son kullanma (AA/YY)"
                        value={form.cardExpiry}
                        onChange={setFormatted('cardExpiry', formatExpiry)}
                        onBlur={blur('cardExpiry')}
                        error={!!shown('cardExpiry')}
                        helperText={shown('cardExpiry')}
                        fullWidth
                        autoComplete="cc-exp"
                        inputProps={{ inputMode: 'numeric' }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="CVV"
                        type="password"
                        value={form.cardCvv}
                        onChange={setFormatted('cardCvv', (v) => digitsOnly(v).slice(0, 4))}
                        onBlur={blur('cardCvv')}
                        error={!!shown('cardCvv')}
                        helperText={shown('cardCvv')}
                        fullWidth
                        autoComplete="cc-csc"
                        inputProps={{ inputMode: 'numeric' }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel id="installments-label">Taksit</InputLabel>
                        <Select
                          labelId="installments-label"
                          label="Taksit"
                          value={form.installments}
                          onChange={set('installments')}
                        >
                          {INSTALLMENT_OPTIONS.map((n) => (
                            <MenuItem key={n} value={n}>
                              {n === 1
                                ? `Peşin: ${formatPrice(total)}`
                                : `${n} taksit: ${n} x ${formatPrice(total / n)} (faizsiz)`}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </Box>
              ) : (
                <Alert severity="info" sx={{ mt: 2, bgcolor: colors.sage }}>
                  Ürünler teslim edilirken kurye ya da kargo görevlisine nakit ödeyeceksin. Kapıda ödemede taksit yoktur.
                </Alert>
              )}
            </Paper>
          </Stack>
        </Grid>

        {/* Özet */}
        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, position: { md: 'sticky' }, top: { md: 88 } }}>
            <Typography variant="h6" gutterBottom>
              Sipariş özeti
            </Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              {items.map(({ product, quantity }) => (
                <Box key={product.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2" sx={{ minWidth: 0 }}>
                    {quantity} x {product.name}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {formatPrice(quantity * Number(product.price))}
                  </Typography>
                </Box>
              ))}
            </Stack>
            <Divider sx={{ mb: 1.5 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Toplam</Typography>
              <Typography variant="h6" sx={{ color: 'text.primary' }}>
                {formatPrice(total)}
              </Typography>
            </Box>
            {isCard && Number(form.installments) > 1 && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {form.installments} x {formatPrice(total / Number(form.installments))} (faizsiz)
              </Typography>
            )}
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              size="large"
              variant="contained"
              color="secondary"
              disabled={placing}
              startIcon={placing ? <CircularProgress size={18} color="inherit" /> : null}
            >
              Siparişi onayla
            </Button>
            <Button component={RouterLink} to="/cart" fullWidth color="inherit" sx={{ mt: 1 }}>
              Sepete dön
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
