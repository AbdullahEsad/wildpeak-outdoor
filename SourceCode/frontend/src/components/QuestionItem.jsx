import { Box, Chip, Paper, Typography } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { formatDate } from '../utils/format.js';
import { colors } from '../theme.js';

/** Bir soru ve cevabı (ya da "Cevap bekleniyor" rozeti). Ürün sayfasında ve Sorularım'da ortak kullanılır. */
export default function QuestionItem({ question, showProduct = false, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <HelpOutlineIcon color="secondary" sx={{ mt: 0.25 }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {showProduct && (
            <Typography variant="caption" color="text.secondary" display="block">
              Ürün: {question.productName}
            </Typography>
          )}
          <Typography sx={{ fontWeight: 600, wordBreak: 'break-word' }}>Soru: {question.questionText}</Typography>
          <Typography variant="caption" color="text.secondary">
            {question.askedBy} · {formatDate(question.createdAt)}
          </Typography>

          {question.answered ? (
            <Box sx={{ mt: 1.5, p: 1.5, bgcolor: colors.sage, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5, color: 'primary.light' }}>
                <CheckCircleIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  Satıcı Onaylı Cevap
                </Typography>
              </Box>
              <Typography sx={{ wordBreak: 'break-word' }}>{question.answerText}</Typography>
              <Typography variant="caption" color="text.secondary">
                {question.answeredBy} · {formatDate(question.answeredAt)}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ mt: 1 }}>
              <Chip size="small" color="warning" variant="outlined" label="Cevap bekleniyor" />
            </Box>
          )}
          {children}
        </Box>
      </Box>
    </Paper>
  );
}
