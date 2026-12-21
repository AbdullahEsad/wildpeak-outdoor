import { useState } from 'react';
import { Box } from '@mui/material';
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupportedOutlined';

/** Shows the product photo; if there is no URL or it fails to load, shows a neutral placeholder. */
export default function ProductImage({ src, alt, height = 190, sx }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <Box
        role="img"
        aria-label={`No image for ${alt}`}
        sx={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#eef0f8',
          color: '#9aa1c3',
          ...sx,
        }}
      >
        <ImageNotSupportedIcon fontSize="large" />
      </Box>
    );
  }
  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      sx={{ width: '100%', height, objectFit: 'contain', bgcolor: '#FAF8F4', display: 'block', ...sx }}
    />
  );
}
