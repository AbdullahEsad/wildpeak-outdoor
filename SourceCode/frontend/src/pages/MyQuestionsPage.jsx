import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import api, { errorMessage } from '../api/client.js';
import QuestionItem from '../components/QuestionItem.jsx';

/** Giriş yapan kullanıcının sorduğu tüm sorular ve aldığı cevaplar. */
export default function MyQuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/questions/my')
      .then(({ data }) => setQuestions(data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <CircularProgress aria-label="Sorular yükleniyor" />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Sorularım
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Ürünler hakkında sorduğun sorular ve satıcıdan aldığın cevaplar.
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      {!error && questions.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
          <ForumOutlinedIcon sx={{ fontSize: 64 }} />
          <Typography variant="h6" gutterBottom>
            Henüz soru sormadın
          </Typography>
          <Button component={RouterLink} to="/" variant="contained" color="secondary">
            Ürünlere göz at
          </Button>
        </Box>
      )}

      <Stack spacing={1.5}>
        {questions.map((q) => (
          <QuestionItem key={q.id} question={q} showProduct>
            <Button component={RouterLink} to={`/products/${q.productId}`} size="small" sx={{ mt: 1 }}>
              Ürüne git
            </Button>
          </QuestionItem>
        ))}
      </Stack>
    </Box>
  );
}
