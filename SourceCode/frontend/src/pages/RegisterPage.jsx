import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Link, Paper, TextField, Typography } from '@mui/material';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { isValidEmail } from '../utils/format.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const errors = {
    fullName: !form.fullName.trim() ? 'Ad soyad gerekli' : '',
    email: !isValidEmail(form.email) ? 'Geçerli bir e-posta adresi gir' : '',
    password: form.password.length < 6 ? 'Şifre en az 6 karakter olmalı' : '',
    confirm: form.confirm !== form.password ? 'Şifreler eşleşmiyor' : '',
  };
  const shown = (field) => (touched[field] ? errors[field] : '');

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, password: true, confirm: true });
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true);
    setError('');
    try {
      const data = await register(form.fullName.trim(), form.email.trim(), form.password);
      notify(`Hesabın oluşturuldu. Hoş geldin, ${data.fullName}!`);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto', mt: 4 }}>
      <Paper variant="outlined" sx={{ p: 4, borderRadius: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <PersonAddAltIcon color="primary" sx={{ fontSize: 40 }} />
          <Typography variant="h5">Hesap oluştur</Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 2 }}>
          <TextField label="Ad soyad" autoComplete="name" autoFocus value={form.fullName} onChange={set('fullName')} onBlur={blur('fullName')} error={!!shown('fullName')} helperText={shown('fullName')} fullWidth />
          <TextField label="E-posta" type="email" autoComplete="email" value={form.email} onChange={set('email')} onBlur={blur('email')} error={!!shown('email')} helperText={shown('email')} fullWidth />
          <TextField label="Şifre" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} onBlur={blur('password')} error={!!shown('password')} helperText={shown('password') || 'En az 6 karakter'} fullWidth />
          <TextField label="Şifre (tekrar)" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} onBlur={blur('confirm')} error={!!shown('confirm')} helperText={shown('confirm')} fullWidth />
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            Kayıt ol
          </Button>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
          Zaten hesabın var mı?{' '}
          <Link component={RouterLink} to="/login" state={location.state}>
            Giriş yap
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
