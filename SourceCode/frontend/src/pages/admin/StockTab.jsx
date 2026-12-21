import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import api, { errorMessage } from '../../api/client.js';
import { useNotify } from '../../context/NotifyContext.jsx';
import StockChip from '../../components/StockChip.jsx';
import { formatPrice } from '../../utils/format.js';

export default function StockTab() {
  const notify = useNotify();
  const [products, setProducts] = useState([]);
  const [edits, setEdits] = useState({}); // productId -> text typed in the input
  const [savingId, setSavingId] = useState(null);
  const [toDelete, setToDelete] = useState(null); // product waiting for the user's confirmation
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => setProducts(data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const valueFor = (p) => (edits[p.id] !== undefined ? edits[p.id] : String(p.stockQuantity));
  const isValid = (text) => text !== '' && Number.isInteger(Number(text)) && Number(text) >= 0;
  const isChanged = (p) => edits[p.id] !== undefined && Number(edits[p.id]) !== p.stockQuantity;

  const save = async (p) => {
    setSavingId(p.id);
    try {
      const { data } = await api.patch(`/products/${p.id}/stock`, { stockQuantity: Number(edits[p.id]) });
      setProducts((list) => list.map((x) => (x.id === data.id ? data : x)));
      setEdits((e) => {
        const { [p.id]: _removed, ...rest } = e;
        return rest;
      });
      notify(`"${data.name}" stoğu ${data.stockQuantity} olarak güncellendi`);
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setSavingId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${toDelete.id}`);
      setProducts((list) => list.filter((x) => x.id !== toDelete.id));
      notify(`"${toDelete.name}" ürünü silindi`);
      setToDelete(null);
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <CircularProgress aria-label="Ürünler yükleniyor" />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Stok adetlerini güncelle
      </Typography>
      {products.length === 0 ? (
        <Typography color="text.secondary">Henüz ürün yok. İlk sekmeden ürün ekleyebilirsin.</Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ürün</TableCell>
                <TableCell>Fiyat</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell>Yeni stok</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>{p.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {p.category}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatPrice(p.price)}</TableCell>
                  <TableCell>
                    <StockChip stock={p.stockQuantity} />
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      value={valueFor(p)}
                      onChange={(e) => setEdits((x) => ({ ...x, [p.id]: e.target.value }))}
                      error={edits[p.id] !== undefined && !isValid(edits[p.id])}
                      inputProps={{ min: 0, step: 1, 'aria-label': `${p.name} için yeni stok`, style: { width: 80 } }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={savingId === p.id ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                      disabled={!isChanged(p) || !isValid(edits[p.id]) || savingId === p.id}
                      onClick={() => save(p)}
                    >
                      Kaydet
                    </Button>
                    <Button
                      color="error"
                      size="small"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() => setToDelete(p)}
                      aria-label={`${p.name} ürününü sil`}
                      sx={{ ml: 1 }}
                    >
                      Sil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={!!toDelete} onClose={() => !deleting && setToDelete(null)} aria-labelledby="delete-title">
        <DialogTitle id="delete-title">Bu ürün silinsin mi?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            "{toDelete?.name}" mağazadan kalkacak. Geçmiş siparişlerde görünmeye devam eder, böylece müşterilerin sipariş geçmişi bozulmaz.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setToDelete(null)} disabled={deleting} color="inherit">
            Vazgeç
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={14} color="inherit" /> : null}
          >
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
