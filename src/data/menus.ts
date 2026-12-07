export interface MenuCatalogItem {
  id: string;
  nama: string;
  harga: number;
  kategori: 'makanan' | 'jajan' | 'cafe';
  lokasi: string;
  kes: number;
  keb: number;
}

export const MAKANAN_LIST: MenuCatalogItem[] = [
  { id: 'm01', nama: 'Ayam Tulang Lunak Kancil', harga: 22_000, kategori: 'makanan', lokasi: 'Kancil', kes: 7, keb: 6 },
  { id: 'm02', nama: 'Katsu Mas Jep', harga: 18_000, kategori: 'makanan', lokasi: 'Kancil', kes: 6, keb: 5 },
  { id: 'm03', nama: 'Sate Pacil', harga: 16_000, kategori: 'makanan', lokasi: 'Kancil', kes: 5, keb: 4 },
  { id: 'm04', nama: 'Ayam KPK', harga: 20_000, kategori: 'makanan', lokasi: 'Kampus', kes: 6, keb: 6 },
  { id: 'm05', nama: 'Ramen Dallas', harga: 22_000, kategori: 'makanan', lokasi: 'Dallas', kes: 6, keb: 8 },
  { id: 'm06', nama: 'Ketoprak', harga: 15_000, kategori: 'makanan', lokasi: 'Sekitar UI', kes: 5, keb: 3 },
  { id: 'm07', nama: 'Tongseng', harga: 20_000, kategori: 'makanan', lokasi: 'Sekitar UI', kes: 6, keb: 6 },
  { id: 'm08', nama: 'Nasi Goreng', harga: 16_000, kategori: 'makanan', lokasi: 'Sekitar UI', kes: 4, keb: 5 },
  { id: 'm09', nama: 'Nasi Bakar', harga: 10_000, kategori: 'makanan', lokasi: 'Kancil', kes: 4, keb: 2 },
  { id: 'm10', nama: 'Nasi Ayam Hainan', harga: 20_000, kategori: 'makanan', lokasi: 'Kancil', kes: 7, keb: 6 },
  { id: 'm11', nama: 'Nasi Alo Dallas', harga: 16_000, kategori: 'makanan', lokasi: 'Dallas', kes: 5, keb: 4 },
  { id: 'm12', nama: 'Gultik', harga: 17_000, kategori: 'makanan', lokasi: 'Sekitar UI', kes: 5, keb: 5 },
  { id: 'm13', nama: 'Preksu Kukel', harga: 20_000, kategori: 'makanan', lokasi: 'Kukel', kes: 5, keb: 7 },
  { id: 'm14', nama: 'Crisbar Kutek', harga: 20_000, kategori: 'makanan', lokasi: 'Kutek', kes: 5, keb: 7 },
  { id: 'm15', nama: 'Seblak Sisesa', harga: 15_000, kategori: 'makanan', lokasi: 'Sekitar UI', kes: 2, keb: 7 },
  { id: 'm16', nama: 'MyChick Kukel', harga: 25_000, kategori: 'makanan', lokasi: 'Kukel', kes: 6, keb: 9 },
  { id: 'm17', nama: 'Seafood Pacil', harga: 18_000, kategori: 'makanan', lokasi: 'Kancil', kes: 6, keb: 5 },
];

export const JAJAN_LIST: MenuCatalogItem[] = [
  { id: 'j01', nama: 'Dimsum Keju', harga: 7_000, kategori: 'jajan', lokasi: 'Kancil', kes: 2, keb: 4 },
  { id: 'j02', nama: 'Shooties', harga: 20_000, kategori: 'jajan', lokasi: 'Kampus', kes: 2, keb: 8 },
  { id: 'j03', nama: 'Karambol', harga: 14_000, kategori: 'jajan', lokasi: 'Kampus', kes: 2, keb: 6 },
  { id: 'j04', nama: 'Crepes Dallas', harga: 12_000, kategori: 'jajan', lokasi: 'Dallas', kes: 2, keb: 6 },
  { id: 'j05', nama: 'Es Krim Singapur', harga: 7_000, kategori: 'jajan', lokasi: 'Sekitar UI', kes: 1, keb: 5 },
];

export const CAFE_LIST: MenuCatalogItem[] = [
  { id: 'c01', nama: 'Fore', harga: 30_000, kategori: 'cafe', lokasi: 'Kafe', kes: 1, keb: 10 },
  { id: 'c02', nama: 'Kylau', harga: 35_000, kategori: 'cafe', lokasi: 'Kafe', kes: 2, keb: 12 },
  { id: 'c03', nama: 'Pndar', harga: 35_000, kategori: 'cafe', lokasi: 'Kafe', kes: 2, keb: 12 },
  { id: 'c04', nama: 'Kopken', harga: 20_000, kategori: 'cafe', lokasi: 'Kafe', kes: 1, keb: 7 },
  { id: 'c05', nama: 'Janjiw', harga: 20_000, kategori: 'cafe', lokasi: 'Kafe', kes: 1, keb: 7 },
  { id: 'c06', nama: 'Tomoro Pacil', harga: 25_000, kategori: 'cafe', lokasi: 'Pacil', kes: 1, keb: 9 },
];

export function sampleUnique<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function sampleTieredMakanan(count: number): MenuCatalogItem[] {
  const hemat = MAKANAN_LIST.filter((m) => m.harga <= 16_000);
  const sedang = MAKANAN_LIST.filter((m) => m.harga > 16_000 && m.harga <= 20_000);
  const sultan = MAKANAN_LIST.filter((m) => m.harga > 20_000);

  const picked: MenuCatalogItem[] = [];
  if (hemat.length > 0) picked.push(sampleUnique(hemat, 1)[0]);
  if (sedang.length > 0 && count >= 2) picked.push(sampleUnique(sedang, 1)[0]);
  if (sultan.length > 0 && count >= 3) picked.push(sampleUnique(sultan, 1)[0]);

  while (picked.length < count) {
    const remaining = MAKANAN_LIST.filter((m) => !picked.some((p) => p.id === m.id));
    if (remaining.length === 0) break;
    picked.push(sampleUnique(remaining, 1)[0]);
  }
  return picked.slice(0, count);
}
