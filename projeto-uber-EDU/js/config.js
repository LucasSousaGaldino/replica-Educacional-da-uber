export const DEFAULT_CENTER = [-7.2342, -39.4094];

export const RECENT_PLACES = [
  { name: 'Praça da Sé', address: 'Centro, Crato - CE', coords: [-7.2342, -39.4094] },
  { name: 'Shopping do Cariri', address: 'Av. Orlando Leite, 250 - Crato - CE', coords: [-7.2268, -39.4187] },
  { name: 'Rodoviária de Crato', address: 'Av. Padre Cícero, Crato - CE', coords: [-7.2236, -39.4112] },
  { name: 'Aeroporto do Cariri', address: 'Juazeiro do Norte - CE', coords: [-7.2192, -39.2704] }
];

export const PICKUP_ZONES = [
  { label: 'Main Entrance', offset: [0.0004, 0.0003] },
  { label: 'North Drop-off Lane', offset: [-0.0005, 0.0006] },
  { label: 'South Gate Pickup', offset: [0.0003, -0.0006] }
];

export const CATEGORIES = [
  {
    id: 'uberx',
    name: 'UberX',
    seats: 4,
    base: 5.00,
    perKm: 1.85,
    etaOffset: 0,
    promoText: null,
    iconKey: 'uberxDark'
  },
  {
    id: 'uberx-share',
    name: 'UberX Share',
    seats: null,
    base: 4.10,
    perKm: 1.45,
    etaOffset: 1,
    promoText: 'Save up to 30% if shared',
    iconKey: 'uberxShare'
  },
  {
    id: 'connect',
    name: 'Connect',
    seats: null,
    base: 3.60,
    perKm: 1.15,
    etaOffset: -2,
    promoText: null,
    iconKey: 'connectMoto'
  }
];

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', iconKey: 'cashBill' },
  { id: 'pix', label: 'Pix', iconKey: 'cashBill' },
  { id: 'card', label: 'Card •••• 4092', iconKey: 'cashBill' }
];

export const INITIAL_TRIPS = [
  {
    id: 101,
    monthGroup: 'Feb 2023',
    dateLabel: '4 Feb, 17:18',
    destination: 'Oniru Private Beach, ...',
    price: 'R$ 18,90',
    category: 'Personal',
    rating: 5
  },
  {
    id: 102,
    monthGroup: 'Nov 2022',
    dateLabel: '4 Nov, 17:18',
    destination: 'Oniru Private Beach, ...',
    price: 'R$ 24,50',
    category: 'Work',
    rating: 5
  },
  {
    id: 103,
    monthGroup: 'Nov 2022',
    dateLabel: '2 Nov, 09:10',
    destination: 'Ikeja City Mall',
    price: 'R$ 15,20',
    category: 'Work',
    rating: 4
  },
  {
    id: 104,
    monthGroup: 'Oct 2023',
    dateLabel: '4 Oct, 17:18',
    destination: 'Oniru Private Beach, ...',
    price: 'R$ 19,80',
    category: 'Personal',
    rating: 5
  }
];

export const MOCK_DRIVERS = [
  { name: 'Carlos Mendes', initials: 'CM', rating: 4.94, car: 'Hyundai HB20 Prata', plate: 'ABC-1D23' },
  { name: 'Fernanda Lima', initials: 'FL', rating: 4.98, car: 'Chevrolet Onix Preto', plate: 'XYZ-9K88' },
  { name: 'Rafael Souza', initials: 'RS', rating: 4.89, car: 'Toyota Corolla Cinza', plate: 'QWE-4F56' }
];

export function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function calculateFare(category, distanceKm) {
  return category.base + distanceKm * category.perKm;
}