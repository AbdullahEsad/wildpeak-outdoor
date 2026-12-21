/** WildPeak Outdoor logosu: dağ ve turuncu çadır. Koyu yeşil zemin (navbar) üzerinde kullanılır. */
export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="WildPeak Outdoor logosu">
      <path d="M5 39 L19 11 L27 26 L31 19 L43 39 Z" fill="#F7F5F0" />
      <path d="M13 39 L24 22 L35 39 Z" fill="#D96B27" />
      <path d="M24 29 L28 39 L20 39 Z" fill="#1B4332" />
      <rect x="3" y="39" width="42" height="3" rx="1.5" fill="#F7F5F0" />
    </svg>
  );
}
