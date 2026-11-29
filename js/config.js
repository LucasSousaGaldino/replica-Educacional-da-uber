export const DEFAULT_CENTER = [-7.2342, -39.4094];

export const RECENT_PLACES = [
  { name: 'Praça da Sé — Centro', address: 'Centro, Crato - CE', coords: [-7.2342, -39.4094] },
  { name: 'Parque de Exposição', address: 'Pimenta, Crato - CE', coords: [-7.2398, -39.4182] },
  { name: 'Cariri Shopping', address: 'Triângulo, Juazeiro do Norte - CE', coords: [-7.2229, -39.3228] },
  { name: 'Aeroporto Orlando Bezerra', address: 'Aeroporto, Juazeiro do Norte - CE', coords: [-7.2189, -39.2701] }
];

export const PICKUP_ZONES = [
  { label: 'Entrada Principal', offset: [0.0004, 0.0003] },
  { label: 'Faixa de Embarque Norte', offset: [-0.0005, 0.0006] },
  { label: 'Portão Sul', offset: [0.0003, -0.0006] }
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
    promoText: 'Economize até 30% compartilhando',
    iconKey: 'uberxShare'
  },
  {
    id: 'connect',
    name: 'Uber Flash',
    seats: null,
    base: 3.60,
    perKm: 1.15,
    etaOffset: -2,
    promoText: null,
    iconKey: 'connectMoto'
  }
];

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Dinheiro', iconKey: 'cashBill' },
  { id: 'pix', label: 'Pix', iconKey: 'cashBill' },
  { id: 'card', label: 'Cartão •••• 4092', iconKey: 'cashBill' }
];

export const INITIAL_TRIPS = [
  {
    id: 101,
    monthGroup: 'Nov 2026',
    dateLabel: '28 Nov, 17:18',
    destination: 'Cariri Shopping',
    price: 'R$ 18,90',
    category: 'Pessoal',
    rating: 5
  },
  {
    id: 102,
    monthGroup: 'Out 2026',
    dateLabel: '14 Out, 09:10',
    destination: 'Aeroporto Orlando Bezerra',
    price: 'R$ 24,50',
    category: 'Trabalho',
    rating: 5
  },
  {
    id: 103,
    monthGroup: 'Out 2026',
    dateLabel: '04 Out, 18:40',
    destination: 'Parque de Exposição',
    price: 'R$ 12,20',
    category: 'Pessoal',
    rating: 5
  }
];

export const MOCK_DRIVERS = [
  { name: 'Carlos Mendes', initials: 'CM', rating: '4,94', car: 'Hyundai HB20 Prata', plate: 'ABC-1D23' },
  { name: 'Fernanda Lima', initials: 'FL', rating: '4,98', car: 'Chevrolet Onix Preto', plate: 'XYZ-9K88' },
  { name: 'Rafael Souza', initials: 'RS', rating: '4,89', car: 'Toyota Corolla Cinza', plate: 'QWE-4F56' }
];

export function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function calculateFare(category, distanceKm) {
  return category.base + distanceKm * category.perKm;
}