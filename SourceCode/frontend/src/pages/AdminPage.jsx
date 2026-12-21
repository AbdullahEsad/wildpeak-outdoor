import { useState } from 'react';
import { Badge, Box, Paper, Tab, Tabs, Typography } from '@mui/material';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import InventoryOutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import AddProductTab from './admin/AddProductTab.jsx';
import StockTab from './admin/StockTab.jsx';
import MessagesTab from './admin/MessagesTab.jsx';

/** Yönetim paneli, istenen üç sekmeyle: ürün ekle, stok yönetimi, mesajlar. */
export default function AdminPage() {
  const [tab, setTab] = useState(0);
  const [unanswered, setUnanswered] = useState(0);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Yönetim paneli
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Ürünleri yönet, stokları güncelle ve müşteri sorularını cevapla.
      </Typography>

      <Paper variant="outlined">
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Yönetim bölümleri"
          sx={{ borderBottom: '1px solid #E4E1D8' }}
        >
          <Tab icon={<AddBoxOutlinedIcon />} iconPosition="start" label="Ürün Ekle" id="admin-tab-0" aria-controls="admin-panel-0" />
          <Tab icon={<InventoryOutlinedIcon />} iconPosition="start" label="Stok Yönetimi" id="admin-tab-1" aria-controls="admin-panel-1" />
          <Tab
            icon={
              <Badge badgeContent={unanswered} color="secondary">
                <MarkEmailUnreadOutlinedIcon />
              </Badge>
            }
            iconPosition="start"
            label="Mesajlar"
            id="admin-tab-2"
            aria-controls="admin-panel-2"
          />
        </Tabs>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Box role="tabpanel" hidden={tab !== 0} id="admin-panel-0" aria-labelledby="admin-tab-0">
            {tab === 0 && <AddProductTab />}
          </Box>
          <Box role="tabpanel" hidden={tab !== 1} id="admin-panel-1" aria-labelledby="admin-tab-1">
            {tab === 1 && <StockTab />}
          </Box>
          <Box role="tabpanel" hidden={tab !== 2} id="admin-panel-2" aria-labelledby="admin-tab-2">
            {tab === 2 && <MessagesTab onUnansweredChange={setUnanswered} />}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
