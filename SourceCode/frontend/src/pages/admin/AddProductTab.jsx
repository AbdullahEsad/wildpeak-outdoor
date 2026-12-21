import { useState } from 'react';
import { Box, Button, CircularProgress, Grid, TextField, Typography } from '@mui/material';
import api, { errorMessage } from '../../api/client.js';
import { useNotify } from '../../context/NotifyContext.jsx';
import ProductImage from '../../components/ProductImage.jsx';

const EMPTY = { name: '', category: '', description: '', price: '', stockQuantity: '', imageUrl: '' };

export default function AddProductTab() {
  const notify = useNotify();
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const errors = {
    name: !form.name.trim() ? 'Ürün adı gerekli' : '',
    price: !(Number(form.price) > 0) ? 'Sıfırdan büyük bir fiyat gir' : '',
    stockQuantity:
      form.stockQuantity === '' || !Number.isInteger(Number(form.stockQuantity)) || Number(form.stockQuantity) < 0
        ? '0 ya da daha büyük bir tam sayı gir'
        : '',
  };
  const shown = (field) => (touched[field] ? errors[field] : '');

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, price: true, stockQuantity: true });
    if (Object.values(errors).some(Boolean)) return;
    setSaving(true);
    try {
      const { data } = await api.post('/products', {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        imageUrl: form.imageUrl.trim(),
      });
      notify(`"${data.name}" ürünü eklendi`);
      setForm(EMPTY);
      setTouched({});
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <Typography variant="h6" gutterBottom>
        Yeni ürün ekle
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Box sx={{ display: 'grid', gap: 2 }}>
            <TextField label="Ürün adı" required value={form.name} onChange={set('name')} onBlur={blur('name')} error={!!shown('name')} helperText={shown('name')} fullWidth />
            <TextField label="Kategori" value={form.category} onChange={set('category')} helperText="Örn: Çadırlar, Uyku Sistemleri, Kamp Mutfağı" fullWidth />
            <TextField label="Açıklama" value={form.description} onChange={set('description')} multiline minRows={3} fullWidth />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Fiyat (TL)" required type="number" inputProps={{ min: 0, step: '0.01' }} value={form.price} onChange={set('price')} onBlur={blur('price')} error={!!shown('price')} helperText={shown('price')} fullWidth />
              <TextField label="Stok adedi" required type="number" inputProps={{ min: 0, step: 1 }} value={form.stockQuantity} onChange={set('stockQuantity')} onBlur={blur('stockQuantity')} error={!!shown('stockQuantity')} helperText={shown('stockQuantity')} fullWidth />
            </Box>
            <TextField label="Görsel adresi (isteğe bağlı)" value={form.imageUrl} onChange={set('imageUrl')} fullWidth />
          </Box>
        </Grid>
        <Grid item xs={12} md={5}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Görsel önizleme
          </Typography>
          <Box sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid #E4E1D8' }}>
            <ProductImage key={form.imageUrl} src={form.imageUrl} alt={form.name || 'yeni ürün'} category={form.category} height={220} />
          </Box>
        </Grid>
      </Grid>
      <Button
        type="submit"
        variant="contained"
        color="secondary"
        size="large"
        disabled={saving}
        startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
        sx={{ mt: 3 }}
      >
        Ürünü ekle
      </Button>
    </Box>
  );
}
