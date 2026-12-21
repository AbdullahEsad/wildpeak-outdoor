import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import api, { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import QuestionItem from './QuestionItem.jsx';

/** Ürün sayfasındaki Soru & Cevap bölümü: herkes okur, giriş yapanlar sorar, admin yönetim panelinden cevaplar. */
export default function ProductQuestions({ productId }) {
  const { isLoggedIn } = useAuth();
  const notify = useNotify();
  const location = useLocation();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/products/${productId}/questions`);
      setQuestions(data);
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = filter.trim().toLocaleLowerCase('tr');
    if (!term) return questions;
    return questions.filter((q) =>
      `${q.questionText} ${q.answerText || ''}`.toLocaleLowerCase('tr').includes(term)
    );
  }, [questions, filter]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await api.post(`/products/${productId}/questions`, { questionText: text.trim() });
      setText('');
      notify('Sorun gönderildi. Satıcı en kısa sürede cevaplayacak.');
      await load();
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="section" aria-labelledby="qa-heading">
      <Typography id="qa-heading" variant="h5" gutterBottom>
        Soru &amp; Cevap ({questions.length} Soru)
      </Typography>

      {isLoggedIn ? (
        <Box component="form" onSubmit={submit} sx={{ mb: 3 }}>
          <TextField
            label="Bu ürün hakkında soru sor"
            value={text}
            onChange={(e) => setText(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            inputProps={{ maxLength: 1000 }}
            helperText={`${text.length}/1000`}
          />
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            endIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
            disabled={sending || !text.trim()}
            sx={{ mt: 1 }}
          >
            Soru Sor
          </Button>
        </Box>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          Bu ürün hakkında soru sormak için{' '}
          <Link component={RouterLink} to="/login" state={{ from: location.pathname }}>
            giriş yap
          </Link>
          .
        </Alert>
      )}

      {questions.length > 0 && (
        <TextField
          placeholder="Sorularda ara…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          fullWidth
          inputProps={{ 'aria-label': 'Sorularda ara' }}
          sx={{ mb: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      )}

      {loading ? (
        <CircularProgress size={24} aria-label="Sorular yükleniyor" />
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : questions.length === 0 ? (
        <Typography color="text.secondary">Henüz soru yok. İlk soruyu sen sor!</Typography>
      ) : visible.length === 0 ? (
        <Typography color="text.secondary">Aramanla eşleşen soru bulunamadı.</Typography>
      ) : (
        <Stack spacing={1.5}>
          {visible.map((q) => (
            <QuestionItem key={q.id} question={q} />
          ))}
        </Stack>
      )}
    </Box>
  );
}
