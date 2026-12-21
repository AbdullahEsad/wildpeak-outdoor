/** Fiyat: 4250 -> "4.250 TL" */
export const formatPrice = (value) =>
  `${Number(value).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} TL`;

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }) : '';

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Mağazadaki kategoriler bu sırayla gösterilir; listede olmayanlar alfabetik olarak sona eklenir. */
export const CATEGORY_ORDER = [
  'Çadırlar',
  'Uyku Sistemleri',
  'Kamp Mutfağı',
  'Kamp Mobilyaları',
  'Aydınlatma & Enerji',
  'Çanta & Aksesuar',
  'Kamp Setleri',
];

export function sortCategories(categories) {
  const rank = (c) => {
    const i = CATEGORY_ORDER.indexOf(c);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  return [...categories].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'tr'));
}

export const ORDER_STATUS_LABELS = { COMPLETED: 'Tamamlandı' };
