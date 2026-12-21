import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import { isValidEmail } from '../utils/format.js';

export default function LoginPage() {
  const { login } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const emailError = touched.email && !isValidEmail(email) ? 'Geçerli bir e-posta adresi gir' : '';
  const passwordError = touched.password && !password ? 'Şifre gerekli' : '';

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!isValidEmail(email) || !password) return;
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      notify(`Tekrar hoş geldin, ${data.fullName}!`);
      navigate(location.state?.from || (data.role === 'ADMIN' ? '/admin' : '/'), { replace: true });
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
          <LockOutlinedIcon color="primary" sx={{ fontSize: 40 }} />
          <Typography variant="h5">Giriş yap</Typography>
          <Typography color="text.secondary" variant="body2">
            WildPeak Outdoor'a hoş geldin
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={submit} noValidate sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label="E-posta"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            error={!!emailError}
            helperText={emailError}
            fullWidth
          />
          <TextField
            label="Şifre"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={!!passwordError}
            helperText={passwordError}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    onClick={() => setShowPassword((s) => !s)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            Giriş yap
          </Button>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
          Hesabın yok mu?{' '}
          <Link component={RouterLink} to="/register" state={location.state}>
            Kayıt ol
          </Link>
        </Typography>

        <Alert severity="info" variant="outlined" sx={{ mt: 3 }}>
          <Typography variant="caption" component="div">
            <strong>Demo hesaplar</strong>
          </Typography>
          <Typography variant="caption" component="div">
            Yönetici: admin@shopease.com / Admin123!
          </Typography>
          <Typography variant="caption" component="div">
            Müşteri: user@shopease.com / User123!
          </Typography>
        </Alert>
      </Paper>
    </Box>
  );
}
