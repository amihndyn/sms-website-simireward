export function formatNumberID(value: number): string {
  return value.toLocaleString('id-ID');
}

export function formatSignedPoints(value: number): string {
  if (value > 0) return `+${formatNumberID(value)}`;
  return formatNumberID(value);
}

export function formatDateID(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${months[(m ?? 1) - 1]} ${y}`;
}
