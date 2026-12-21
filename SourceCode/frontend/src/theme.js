import { createTheme } from '@mui/material/styles';

// WildPeak Outdoor tasarım sistemi: "Orman & Toprak" teması.
// Tek bir tema = her sayfada aynı renk, köşe yuvarlaklığı ve yazı tipi (UI/UX: tutarlılık).
export const colors = {
  pine: '#1B4332', // Çam yeşili: navbar, footer, başlıklar
  fire: '#D96B27', // Kamp ateşi turuncusu: ana eylem butonları ve rozetler
  stone: '#F7F5F0', // Sıcak taş kremi: sayfa arka planı
  white: '#FFFFFF', // Kartlar ve kutular
  coal: '#1F2421', // Kömür grisi: gövde metni, fiyatlar
  rock: '#6B726E', // Kaya grisi: yardımcı metin, çizgiler
  sage: '#E6F2EC', // Adaçayı yeşili: "Stokta Var" ve "Satıcı Onaylı Cevap" zemini
  line: '#E4E1D8',
};

const headingFont = '"Plus Jakarta Sans", "Inter", "Segoe UI", Arial, sans-serif';

const theme = createTheme({
  palette: {
    primary: { main: colors.pine, light: '#2D6A4F', dark: '#12301F', contrastText: '#FFFFFF' },
    secondary: { main: colors.fire, dark: '#B8561B', contrastText: '#FFFFFF' },
    background: { default: colors.stone, paper: colors.white },
    text: { primary: colors.coal, secondary: colors.rock },
    success: { main: '#2D6A4F' },
    error: { main: '#C0392B' },
    divider: colors.line,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
    h1: { fontFamily: headingFont, fontWeight: 800, color: colors.pine },
    h2: { fontFamily: headingFont, fontWeight: 800, color: colors.pine },
    h3: { fontFamily: headingFont, fontWeight: 800, color: colors.pine },
    h4: { fontFamily: headingFont, fontWeight: 800, color: colors.pine },
    h5: { fontFamily: headingFont, fontWeight: 700, color: colors.pine },
    h6: { fontFamily: headingFont, fontWeight: 700, color: colors.pine },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${colors.line}`,
          boxShadow: '0 2px 10px rgba(27, 67, 50, 0.06)',
        },
      },
    },
    MuiPaper: { styleOverrides: { outlined: { borderColor: colors.line } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
  },
});

export default theme;
