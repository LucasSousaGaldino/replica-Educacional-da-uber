export const DEFAULT_CENTER = [-7.2342, -39.4094];

export const RECENT_PLACES = [
  { name: 'Praça da Sé', address: 'Centro, Crato - CE', coords: [-7.2342, -39.4094] },
  { name: 'Shopping do Cariri', address: 'Av. Orlando Leite, 250 - Crato - CE', coords: [-7.2268, -39.4187] },
  { name: 'Rodoviária de Crato', address: 'Av. Padre Cícero, Crato - CE', coords: [-7.2236, -39.4112] },
  { name: 'Aeroporto do Cariri', address: 'Juazeiro do Norte - CE', coords: [-7.2192, -39.2704] }
];

export const PICKUP_ZONES = [
  { label: 'Entrada principal', offset: [0.0004, 0.0003] },
  { label: 'Desembarque norte', offset: [-0.0005, 0.0006] },
  { label: 'Embarque no portão sul', offset: [0.0003, -0.0006] }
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
    name: 'UberX Compartilha',
    seats: null,
    base: 4.10,
    perKm: 1.45,
    etaOffset: 1,
    promoText: 'Economize até 30% compartilhando a viagem',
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
  { id: 'cash', label: 'Dinheiro', iconKey: 'cashBill' },
  { id: 'pix', label: 'Pix', iconKey: 'cashBill' },
  { id: 'card', label: 'Cartão •••• 4092', iconKey: 'cashBill' }
];

export const INITIAL_TRIPS = [
  {
    id: 101,
    monthGroup: 'fevereiro de 2023',
    dateLabel: '4 de fev. às 17:18',
    destination: 'Shopping do Cariri',
    price: 'R$ 18,90',
    category: 'Pessoal',
    rating: 5
  },
  {
    id: 102,
    monthGroup: 'novembro de 2022',
    dateLabel: '4 de nov. às 17:18',
    destination: 'Praça da Sé',
    price: 'R$ 24,50',
    category: 'Trabalho',
    rating: 5
  },
  {
    id: 103,
    monthGroup: 'novembro de 2022',
    dateLabel: '2 de nov. às 09:10',
    destination: 'Rodoviária de Crato',
    price: 'R$ 15,20',
    category: 'Trabalho',
    rating: 4
  },
  {
    id: 104,
    monthGroup: 'outubro de 2023',
    dateLabel: '4 de out. às 17:18',
    destination: 'Aeroporto do Cariri',
    price: 'R$ 19,80',
    category: 'Pessoal',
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