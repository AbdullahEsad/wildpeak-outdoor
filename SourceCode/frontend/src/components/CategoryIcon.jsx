import CabinIcon from '@mui/icons-material/Cabin';
import BedIcon from '@mui/icons-material/Bed';
import OutdoorGrillIcon from '@mui/icons-material/OutdoorGrill';
import ChairIcon from '@mui/icons-material/Chair';
import FlashlightOnIcon from '@mui/icons-material/FlashlightOn';
import BackpackIcon from '@mui/icons-material/Backpack';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import TerrainIcon from '@mui/icons-material/Terrain';

const ICONS = {
  Çadırlar: CabinIcon,
  'Uyku Sistemleri': BedIcon,
  'Kamp Mutfağı': OutdoorGrillIcon,
  'Kamp Mobilyaları': ChairIcon,
  'Aydınlatma & Enerji': FlashlightOnIcon,
  'Çanta & Aksesuar': BackpackIcon,
  'Kamp Setleri': Inventory2Icon,
};

/** Kategoriye uygun ikon; bilinmeyen kategori için dağ ikonu. */
export default function CategoryIcon({ category, ...props }) {
  const Icon = ICONS[category] || TerrainIcon;
  return <Icon {...props} />;
}
