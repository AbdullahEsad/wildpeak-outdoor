import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';

export default function NotFoundPage() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography variant="h2" sx={{ fontWeight: 800 }}>
        404
      </Typography>
      <Typography variant="h6" gutterBottom>
        Bu sayfa bulunamadı. Patika kaybolmuş olabilir.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" color="secondary">
        Ana sayfaya dön
      </Button>
    </Box>
  );
}
