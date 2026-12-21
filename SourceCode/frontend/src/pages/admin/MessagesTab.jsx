import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import api, { errorMessage } from '../../api/client.js';
import { useNotify } from '../../context/NotifyContext.jsx';
import QuestionItem from '../../components/QuestionItem.jsx';

/** Müşteri sorularının gelen kutusu. Yazılan cevap ürün sayfasında görünür. */
export default function MessagesTab({ onUnansweredChange }) {
  const notify = useNotify();
  const [filter, setFilter] = useState('unanswered'); // 'unanswered' | 'all'
  const [questions, setQuestions] = useState([]);
  const [drafts, setDrafts] = useState({}); // questionId -> reply text
  const [editing, setEditing] = useState({}); // questionId -> true while editing an existing answer
  const [sendingId, setSendingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/questions', { params: { unansweredOnly: filter === 'unanswered' } });
      setQuestions(data);
      setError('');
      if (filter === 'unanswered') onUnansweredChange?.(data.length);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filter, onUnansweredChange]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  // The tab badge needs the unanswered count even when "Tümü" seçili.
  useEffect(() => {
    if (filter === 'all') {
      api
        .get('/admin/questions', { params: { unansweredOnly: true } })
        .then(({ data }) => onUnansweredChange?.(data.length))
        .catch(() => {});
    }
  }, [filter, onUnansweredChange]);

  const send = async (q) => {
    const text = (drafts[q.id] ?? '').trim();
    if (!text) return;
    setSendingId(q.id);
    try {
      await api.put(`/admin/questions/${q.id}/answer`, { answerText: text });
      notify('Cevap müşteriye iletildi');
      setDrafts((d) => ({ ...d, [q.id]: '' }));
      setEditing((e) => ({ ...e, [q.id]: false }));
      await load();
      if (filter === 'all') {
        const { data } = await api.get('/admin/questions', { params: { unansweredOnly: true } });
        onUnansweredChange?.(data.length);
      }
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setSendingId(null);
    }
  };

  const replyForm = (q) => (
    <Box sx={{ mt: 2 }}>
      <TextField
        label={q.answered ? 'Cevabını düzenle' : 'Cevabın'}
        value={drafts[q.id] ?? ''}
        onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
        multiline
        minRows={2}
        fullWidth
        inputProps={{ maxLength: 2000 }}
      />
      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button
          variant="contained"
          color="secondary"
          size="small"
          endIcon={sendingId === q.id ? <CircularProgress size={14} color="inherit" /> : <SendIcon />}
          disabled={sendingId === q.id || !(drafts[q.id] ?? '').trim()}
          onClick={() => send(q)}
        >
          Cevabı gönder
        </Button>
        {q.answered && (
          <Button size="small" color="inherit" onClick={() => setEditing((e) => ({ ...e, [q.id]: false }))}>
            Vazgeç
          </Button>
        )}
      </Box>
    </Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Typography variant="h6">Müşteri mesajları</Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={filter}
          onChange={(_, v) => v && setFilter(v)}
          aria-label="Mesajları filtrele"
        >
          <ToggleButton value="unanswered">Cevapsız</ToggleButton>
          <ToggleButton value="all">Tümü</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {loading ? (
        <CircularProgress aria-label="Mesajlar yükleniyor" />
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : questions.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          {filter === 'unanswered' ? 'Harika! Cevapsız soru kalmadı.' : 'Henüz soru yok.'}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {questions.map((q) => (
            <QuestionItem key={q.id} question={q} showProduct>
              <Box sx={{ mt: 1 }}>
                <Button component={RouterLink} to={`/products/${q.productId}`} size="small">
                  Ürünü gör
                </Button>
                {q.answered && !editing[q.id] && (
                  <Button
                    size="small"
                    onClick={() => {
                      setDrafts((d) => ({ ...d, [q.id]: q.answerText }));
                      setEditing((e) => ({ ...e, [q.id]: true }));
                    }}
                  >
                    Cevabı düzenle
                  </Button>
                )}
              </Box>
              {(!q.answered || editing[q.id]) && replyForm(q)}
            </QuestionItem>
          ))}
        </Stack>
      )}
    </Box>
  );
}
