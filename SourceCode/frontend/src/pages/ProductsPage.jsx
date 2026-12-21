import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  Container,
  Chip,
  FormControl,
  Grid,
  Stack,
  Button,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import TerrainIcon from '@mui/icons-material/Terrain';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import api, { errorMessage } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { sortCategories } from '../utils/format.js';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => setProducts(data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const goToCatalog = (cat) => {
    setCategory(cat);
    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const categories = useMemo(
    () => sortCategories([...new Set(products.map((p) => p.category).filter(Boolean))]),
    [products]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('tr');
    const list = products.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!term || p.name.toLocaleLowerCase('tr').includes(term))
    );
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list; // "newest": sunucudan geldiği sırada (en yeni önce)
  }, [products, search, category, sort]);

  return (
    <Box>
      {/* Karşılama alanı (tam genişlik) */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          color: '#F7F5F0',
          bgcolor: '#0B1F14',
          borderBottom: '3px solid #D96B27',
        }}
      >
        {/* Arka plan fotoğrafı + yeşil karartma */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              "linear-gradient(95deg, rgba(11,31,20,0.93) 0%, rgba(18,48,31,0.80) 52%, rgba(18,48,31,0.40) 100%), url('/images/hero-wildpeak.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 6, md: 9 } }}>
        <Grid container spacing={4} alignItems="center" sx={{ position: 'relative' }}>
          <Grid item xs={12} md={7}>
            <Chip
              icon={<TerrainIcon sx={{ color: '#F7F5F0 !important' }} />}
              label="ÇADIRDAN KAMP MUTFAĞINA · SEZON 2026"
              sx={{ bgcolor: 'rgba(217,107,39,0.95)', color: '#fff', fontWeight: 700, letterSpacing: '0.06em', mb: 2.5 }}
            />
            <Typography
              variant="h2"
              component="h1"
              sx={{ color: '#FFFFFF', fontSize: { xs: '2rem', sm: '2.65rem', md: '3.25rem' }, lineHeight: 1.12, mb: 2 }}
            >
              Kamp ateşi yanmadan önce çantan hazır olsun.
            </Typography>
            <Typography sx={{ color: '#E3F0E8', maxWidth: 600, lineHeight: 1.65, mb: 3.5, fontSize: { xs: '0.98rem', md: '1.1rem' } }}>
              Dört mevsim çadırlardan uyku sistemlerine, kamp ocaklarından aydınlatmaya kadar tüm doğa ekipmanı tek katalogda. Aklına takılanı satıcıya sor, kartla taksitli ya da kapıda nakit öde.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button variant="contained" color="secondary" size="large" onClick={() => goToCatalog('all')} sx={{ px: 3.5, py: 1.35, fontWeight: 700, fontSize: '0.96rem' }}>
                Tüm ürünleri keşfet ({products.length || 34})
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => goToCatalog('Kamp Setleri')}
                sx={{ px: 3, py: 1.35, color: '#FFFFFF', borderColor: 'rgba(247,245,240,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                Hazır kamp setleri
              </Button>
            </Stack>
          </Grid>

          {/* Sağda bilgi paneli */}
          <Grid item xs={12} md={5}>
            <Box
              sx={{
                p: { xs: 2.5, md: 3 },
                borderRadius: 2,
                bgcolor: 'rgba(11,31,20,0.62)',
                border: '1px solid rgba(247,245,240,0.18)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.5, color: '#F7F5F0', opacity: 0.85, mb: 1.5 }}>
                WILDPEAK STANDARTLARI
              </Typography>
              <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {[
                  { big: `${products.length || 34}`, small: 'Ürün, stokta takipli' },
                  { big: '7 Kategori', small: 'Çadırdan kamp mutfağına' },
                ].map((box) => (
                  <Grid item xs={6} key={box.small}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(247,245,240,0.08)' }}>
                      <Typography sx={{ fontSize: { xs: 24, md: 30 }, fontWeight: 800, color: '#F7F5F0', lineHeight: 1.2 }}>
                        {box.big}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: '#E3F0E8', opacity: 0.9 }}>{box.small}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              <Stack spacing={1.4}>
                {[
                  <>Her üründe <strong>satıcıya soru sor</strong>, cevabı sayfada oku</>,
                  <>Kartla <strong>9 taksite kadar faizsiz</strong> ya da kapıda nakit öde</>,
                  <>Sipariş geçmişin <strong>tarih ve ödeme bilgisiyle</strong> kayıtlı</>,
                ].map((text, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
                    <CheckCircleOutlineIcon sx={{ color: '#D96B27', fontSize: 22, mt: '1px' }} />
                    <Typography sx={{ fontSize: 15, color: '#E3F0E8' }}>{text}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Grid>
        </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box id="katalog" sx={{ scrollMarginTop: 88 }} />

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <TextField
          label="Ürün ara"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 220 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 190 }}>
          <InputLabel id="sort-label">Sırala</InputLabel>
          <Select labelId="sort-label" label="Sırala" value={sort} onChange={(e) => setSort(e.target.value)}>
            <MenuItem value="newest">En yeni</MenuItem>
            <MenuItem value="price-asc">Fiyat: düşükten yükseğe</MenuItem>
            <MenuItem value="price-desc">Fiyat: yüksekten düşüğe</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Kategori çipleri */}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }} role="group" aria-label="Kategoriler">
        <Chip
          label="Tümü"
          clickable
          color={category === 'all' ? 'primary' : 'default'}
          variant={category === 'all' ? 'filled' : 'outlined'}
          onClick={() => setCategory('all')}
        />
        {categories.map((c) => (
          <Chip
            key={c}
            label={c}
            icon={<CategoryIcon category={c} />}
            clickable
            color={category === c ? 'primary' : 'default'}
            variant={category === c ? 'filled' : 'outlined'}
            onClick={() => setCategory(c)}
          />
        ))}
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Grid container spacing={3}>
          {[...Array(8)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Card>
                <Skeleton variant="rectangular" height={190} />
                <Box sx={{ p: 2 }}>
                  <Skeleton width="70%" />
                  <Skeleton width="40%" />
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        !error &&
        (visible.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <SearchOffIcon sx={{ fontSize: 56 }} />
            <Typography variant="h6">Ürün bulunamadı</Typography>
            <Typography>Farklı bir arama terimi ya da kategori dene.</Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {visible.map((p) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        ))
      )}
      </Container>
    </Box>
  );
}
