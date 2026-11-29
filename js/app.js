import {
  DEFAULT_CENTER,
  RECENT_PLACES,
  PICKUP_ZONES,
  CATEGORIES,
  PAYMENT_METHODS,
  MOCK_DRIVERS,
  calculateFare,
  formatCurrency
} from './config.js';
import { Storage } from './storage.js';
import { RideMap } from './map.js';
import { ICONS } from './icons.js';

document.querySelectorAll('[data-svg]').forEach(el => {
  const key = el.dataset.svg;
  if (ICONS[key]) el.innerHTML = ICONS[key];
});

lucide.createIcons();
const rideMap = new RideMap('map', DEFAULT_CENTER);

const state = {
  origin: null,
  stops: [],
  destination: null,
  activeSlot: 'destination',
  selectedZoneIndex: 0,
  tripPurpose: 'Pessoal',
  activeTripFilter: 'Todas',
  routeData: null,
  selectedCategory: CATEGORIES[0],
  driver: null,
  rating: 5,
  searchTimer: null
};
let customSearchPlaces = [];

// ==========================================
// NAVEGAÇÃO ENTRE ABAS
// ==========================================
const tabs = ['home', 'services', 'activity', 'account'];
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabs.forEach(t => document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== target));

    document.querySelectorAll('.nav-btn').forEach(b => {
      const active = b.dataset.tab === target;
      b.classList.toggle('text-black', active);
      b.classList.toggle('text-gray-400', !active);
    });

    if (target === 'activity') renderActivity();
  });
});

document.getElementById('btn-trips-back').addEventListener('click', () => {
  document.querySelector('[data-tab="home"]').click();
});

// Abas superiores da tela inicial: Viagens e Entrega
const topRides = document.getElementById('top-tab-rides');
const topDelivery = document.getElementById('top-tab-delivery');

topRides.addEventListener('click', () => {
  topRides.classList.add('border-black', 'text-black');
  topRides.classList.remove('border-transparent', 'text-gray-500');
  topDelivery.classList.remove('border-black', 'text-black');
  topDelivery.classList.add('border-transparent', 'text-gray-500');
  document.getElementById('home-rides-content').classList.remove('hidden');
  document.getElementById('home-delivery-content').classList.add('hidden');
});

topDelivery.addEventListener('click', () => {
  topDelivery.classList.add('border-black', 'text-black');
  topDelivery.classList.remove('border-transparent', 'text-gray-500');
  topRides.classList.remove('border-black', 'text-black');
  topRides.classList.add('border-transparent', 'text-gray-500');
  document.getElementById('home-delivery-content').classList.remove('hidden');
  document.getElementById('home-rides-content').classList.add('hidden');
});

document.getElementById('btn-see-all-services').addEventListener('click', () => {
  document.querySelector('[data-tab="services"]').click();
});

// ==========================================
// Modal para agendar uma viagem
// ==========================================
const scheduleModal = document.getElementById('schedule-modal');

document.getElementById('btn-open-schedule').addEventListener('click', () => {
  scheduleModal.classList.remove('hidden');
  lucide.createIcons();
});

document.getElementById('btn-close-schedule').addEventListener('click', () => {
  scheduleModal.classList.add('hidden');
});

document.getElementById('btn-set-pickup-time').addEventListener('click', () => {
  const dateVal = document.getElementById('schedule-date-select').value;
  const timeVal = document.getElementById('schedule-time-select').value;
  document.getElementById('schedule-label').textContent = `${dateVal}, ${timeVal.split(' - ')[0]}`;
  scheduleModal.classList.add('hidden');
});

// ==========================================
// Renderização da tela inicial e do histórico de viagens
// ==========================================
function renderHomeRecentPlaces() {
  const container = document.getElementById('home-recent-places');
  container.innerHTML = RECENT_PLACES.slice(0, 2).map((place, idx) => `
    <button data-idx="${idx}" type="button" class="home-place-btn w-full py-3.5 flex items-center justify-between text-left hover:bg-gray-50 transition">
      <div class="flex items-center gap-3.5 overflow-hidden">
        <div class="w-9 h-9 rounded-full bg-[#EEEEEE] flex items-center justify-center shrink-0">
          <i data-lucide="map-pin" class="w-4 h-4 fill-black text-white"></i>
        </div>
        <div class="overflow-hidden">
          <p class="font-bold text-sm text-black truncate">${place.name}</p>
          <p class="text-xs text-gray-500 truncate mt-0.5">${place.address}</p>
        </div>
      </div>
      <i data-lucide="chevron-right" class="w-4 h-4 text-gray-400 shrink-0 ml-2"></i>
    </button>
  `).join('');
  lucide.createIcons();

  document.querySelectorAll('.home-place-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openRideFlow(RECENT_PLACES[btn.dataset.idx]);
    });
  });
}

function renderActivity() {
  const allTrips = Storage.getTrips();
  const filtered = state.activeTripFilter === 'Todas'
    ? allTrips
    : allTrips.filter(t => t.category === state.activeTripFilter);

  const list = document.getElementById('activity-list');
  if (!filtered.length) {
    list.innerHTML = `<p class="text-xs text-gray-400 py-6 text-center">Nenhuma viagem nesta categoria.</p>`;
    return;
  }

  // Agrupa as viagens por mês
  const grouped = filtered.reduce((acc, trip) => {
    const key = trip.monthGroup || 'Recentes';
    if (!acc[key]) acc[key] = [];
    acc[key].push(trip);
    return acc;
  }, {});

  list.innerHTML = Object.entries(grouped).map(([month, items]) => `
    <div>
      <h2 class="text-sm font-bold text-black mb-2.5">${month}</h2>
      <div class="divide-y divide-gray-100">
        ${items.map(t => `
          <div class="py-3 flex items-start justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0">
              <div class="w-8 h-8 rounded bg-[#F3F3F3] flex items-center justify-center shrink-0 mt-0.5">
                <i data-lucide="receipt" class="w-4 h-4 text-black"></i>
              </div>
              <div class="min-w-0">
                <p class="font-bold text-xs text-black truncate">${t.destination}</p>
                <p class="text-[11px] text-gray-500 mt-0.5">${t.dateLabel}</p>
                <p class="text-[11px] text-gray-400 mt-0.5">${t.category}</p>
              </div>
            </div>
            <span class="font-bold text-xs text-black shrink-0">${t.price}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

document.querySelectorAll('.trip-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.activeTripFilter = btn.dataset.tripFilter;
    document.querySelectorAll('.trip-filter-btn').forEach(b => {
      const active = b.dataset.tripFilter === state.activeTripFilter;
      b.classList.toggle('bg-black', active);
      b.classList.toggle('text-white', active);
      b.classList.toggle('bg-[#F3F3F3]', !active);
      b.classList.toggle('text-black', !active);
    });
    renderActivity();
  });
});

function renderAccount() {
  const user = Storage.getUser();
  document.getElementById('account-user-name').textContent = user.name;
  document.getElementById('account-avatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('input-account-name').value = user.name;
}

document.getElementById('btn-save-account').addEventListener('click', () => {
  Storage.saveUser(document.getElementById('input-account-name').value);
  renderAccount();
});

document.getElementById('btn-clear-history').addEventListener('click', () => {
  Storage.clearTrips();
  renderActivity();
});

// ==========================================
// FLUXO DE CORRIDA: TELA 04 + TELA 05 + CARROS
// ==========================================
const overlay = document.getElementById('ride-flow-overlay');
const topBar = document.getElementById('flow-top-bar');
const floatingBack = document.getElementById('btn-floating-back');
const rideSteps = ['route-picker', 'pickup-zone', 'choose-car', 'searching', 'on-trip', 'rate-trip'];
let paymentIndex = 0;

function showRideStep(step) {
  rideSteps.forEach(s => document.getElementById(`step-${s}`).classList.toggle('hidden', s !== step));
  const showTop = step === 'route-picker';
  topBar.classList.toggle('hidden', !showTop);
  floatingBack.classList.toggle('hidden', showTop);
}

function renderPaymentMethod() {
  const method = PAYMENT_METHODS[paymentIndex];
  document.getElementById('payment-icon-slot').innerHTML = ICONS[method.iconKey] || '';
  document.getElementById('payment-label').textContent = method.label;
}

document.getElementById('btn-toggle-payment').addEventListener('click', () => {
  paymentIndex = (paymentIndex + 1) % PAYMENT_METHODS.length;
  renderPaymentMethod();
});

function getAllWaypoints() {
  const list = [];
  if (state.origin) list.push(state.origin);
  state.stops.forEach(s => { if (s) list.push(s); });
  if (state.destination) list.push(state.destination);
  return list;
}

function validateWaypoints() {
  const btn = document.getElementById('btn-to-pickup-zone');
  const wps = getAllWaypoints();
  const hasAllStopsFilled = state.stops.every(Boolean);
  btn.disabled = !(state.origin && state.destination && hasAllStopsFilled && wps.length >= 2);
}

function renderWaypointInputs() {
  const container = document.getElementById('waypoints-inputs');

  const rows = [
    {
      slot: 'origin',
      label: state.origin ? state.origin.name : '',
      placeholder: 'Ponto de partida',
      markerHtml: `<span class="w-2 h-2 rounded-full bg-black mr-2.5 shrink-0"></span>`,
      canRemove: false
    },
    ...state.stops.map((stop, idx) => ({
      slot: `stop-${idx}`,
      label: stop ? stop.name : '',
      placeholder: 'Adicionar parada',
      markerHtml: `<span class="w-2 h-2 rounded-full bg-gray-700 mr-2.5 shrink-0"></span>`,
      canRemove: true,
      stopIndex: idx
    })),
    {
      slot: 'destination',
      label: state.destination ? state.destination.name : '',
      placeholder: 'Ponto de chegada',
      markerHtml: `<span class="w-2 h-2 bg-black mr-2.5 shrink-0"></span>`,
      canRemove: false
    }
  ];

  container.innerHTML = rows.map(row => {
    const isActive = state.activeSlot === row.slot;
    return `
      <div data-slot="${row.slot}" class="slot-box flex items-center justify-between bg-[#F3F3F3] rounded-md px-3 py-2 cursor-pointer transition ${isActive ? 'ring-1.5 ring-black bg-white' : ''}">
        <div class="flex items-center flex-1 min-w-0">
          ${row.markerHtml}
          <span class="text-xs font-medium truncate ${row.label ? 'text-black font-semibold' : 'text-gray-500'}">${row.label || row.placeholder}</span>
        </div>
        <div class="flex items-center gap-1.5 ml-1">
          ${row.canRemove ? `
            <button type="button" data-remove-idx="${row.stopIndex}" class="remove-stop-btn text-gray-500 hover:text-black p-0.5">
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          ` : ''}
          <i data-lucide="equal" class="w-3.5 h-3.5 text-gray-400"></i>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();

  document.querySelectorAll('.slot-box').forEach(box => {
    box.addEventListener('click', () => {
      state.activeSlot = box.dataset.slot;
      if (box.dataset.slot === 'origin') {
        document.getElementById('route-place-search').placeholder = 'Buscar ponto de partida';
        document.getElementById('route-picker-label').textContent = 'Escolha o ponto de partida';
      } else if (box.dataset.slot === 'destination') {
        document.getElementById('route-place-search').placeholder = 'Buscar ponto de chegada';
        document.getElementById('route-picker-label').textContent = 'Escolha o ponto de chegada';
      } else {
        document.getElementById('route-picker-label').textContent = 'Escolha uma parada';
      }
      renderWaypointInputs();
    });
  });

  document.querySelectorAll('.remove-stop-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.removeIdx);
      state.stops.splice(idx, 1);
      state.activeSlot = 'destination';
      renderWaypointInputs();
      validateWaypoints();
    });
  });
}

function renderPickerPlaces() {
  const pickerList = document.getElementById('picker-places-list');
  const places = customSearchPlaces.length ? customSearchPlaces : RECENT_PLACES;
  pickerList.innerHTML = places.map((place, idx) => `
    <button type="button" data-place-idx="${idx}" class="pick-place-btn w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-100 text-left">
      <div class="w-7 h-7 rounded-full bg-[#EEEEEE] flex items-center justify-center shrink-0">
        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-black"></i>
      </div>
      <div class="overflow-hidden">
        <p class="text-xs font-bold text-black truncate">${place.name}</p>
        <p class="text-[10px] text-gray-500 truncate">${place.address}</p>
      </div>
    </button>
  `).join('');
  lucide.createIcons();

  document.querySelectorAll('.pick-place-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const places = customSearchPlaces.length ? customSearchPlaces : RECENT_PLACES;
      const place = places[Number(btn.dataset.placeIdx)];

      if (state.activeSlot === 'origin') {
        state.origin = place;
        state.activeSlot = 'destination';
      } else if (state.activeSlot.startsWith('stop-')) {
        const stopIdx = Number(state.activeSlot.split('-')[1]);
        state.stops[stopIdx] = place;
        state.activeSlot = 'destination';
      } else {
        state.destination = place;
      }

      renderWaypointInputs();
      validateWaypoints();
    });
  });
}

document.getElementById('btn-add-stop').addEventListener('click', () => {
  if (state.stops.length >= 3) return;
  state.stops.push(null);
  state.activeSlot = `stop-${state.stops.length - 1}`;
  renderWaypointInputs();
  validateWaypoints();
});

// Tela para escolher o local de embarque
function openPickupZoneStep() {
  showRideStep('pickup-zone');
  document.getElementById('pickup-place-title').textContent = state.origin.name;

  const zone = PICKUP_ZONES[state.selectedZoneIndex];
  const zoneCoords = [
    state.origin.coords[0] + zone.offset[0],
    state.origin.coords[1] + zone.offset[1]
  ];
  rideMap.showPickupZone(zoneCoords, `${state.origin.name.slice(0, 3).toUpperCase()} - ${zone.label}`);

  const zonesEl = document.getElementById('pickup-zones-list');
  zonesEl.innerHTML = PICKUP_ZONES.map((z, idx) => {
    const active = idx === state.selectedZoneIndex;
    return `
      <button type="button" data-zone-idx="${idx}" class="zone-item w-full py-2.5 px-2 text-left rounded-lg transition ${active ? 'bg-blue-50/70' : 'hover:bg-gray-50'}">
        <p class="text-xs font-medium ${active ? 'text-blue-600 font-semibold' : 'text-gray-700'}">
          ${state.origin.name.slice(0, 3).toUpperCase()} - Selecione a área de embarque — ${z.label}
        </p>
      </button>
    `;
  }).join('');

  document.querySelectorAll('.zone-item').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedZoneIndex = Number(btn.dataset.zoneIdx);
      openPickupZoneStep();
    });
  });
}

document.getElementById('btn-to-pickup-zone').addEventListener('click', () => {
  openPickupZoneStep();
});

document.getElementById('btn-pickup-search-mode').addEventListener('click', () => {
  state.activeSlot = 'origin';
  renderWaypointInputs();
  renderPickerPlaces();
  showRideStep('route-picker');
});

document.getElementById('btn-confirm-pickup').addEventListener('click', () => {
  startRouteCalculation();
});

function openRideFlow(preselectedDest = null) {
  overlay.classList.remove('hidden');
  rideMap.refreshSize();
  state.stops = [];
  state.origin = null;
  state.destination = null;
  state.activeSlot = 'origin';
  customSearchPlaces = [];
  document.getElementById('route-place-search').value = '';
  document.getElementById('route-place-search').placeholder = 'Buscar ponto de partida';
  document.getElementById('route-picker-label').textContent = 'Escolha o ponto de partida';

  if (preselectedDest) {
    state.destination = preselectedDest;
    state.activeSlot = 'origin';
  } else {
    state.activeSlot = 'origin';
  }
  renderWaypointInputs();
  renderPickerPlaces();
  validateWaypoints();
  showRideStep('route-picker');
}

async function startRouteCalculation() {
  const waypoints = getAllWaypoints();
  showRideStep('choose-car');
  renderPaymentMethod();
  document.getElementById('categories-list').innerHTML = `<p class="text-xs text-gray-400 py-6 text-center">Calculando o trajeto...</p>`;

  try {
    const goToPicker = () => {
      renderWaypointInputs();
      renderPickerPlaces();
      validateWaypoints();
      showRideStep('route-picker');
    };

    state.routeData = await rideMap.drawRoute(waypoints, 12, goToPicker);
    renderCategories();
  } catch (e) {
    alert('Não foi possível traçar a rota nas vias.');
    renderWaypointInputs();
    renderPickerPlaces();
    validateWaypoints();
    showRideStep('route-picker');
  }
}

function renderCategories() {
  const list = document.getElementById('categories-list');
  const now = new Date();
  const baseMins = state.routeData.durationMin;

  list.innerHTML = CATEGORIES.map(cat => {
    const fare = formatCurrency(calculateFare(cat, state.routeData.distanceKm));
    const active = cat.id === state.selectedCategory.id;
    const etaMins = Math.max(1, baseMins + cat.etaOffset);

    const dropoffDate = new Date(now.getTime() + etaMins * 60000);
    const fmtTime = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

    const timeSubline = cat.id === 'uberx-share'
      ? `${fmtTime(dropoffDate)} - ${fmtTime(new Date(dropoffDate.getTime() + 6 * 60000))} · em ${etaMins} min`
      : `${fmtTime(dropoffDate)} · em ${etaMins} min`;

    return `
      <button data-id="${cat.id}" type="button" class="cat-item w-full flex items-center justify-between px-4 py-3 text-left transition ${active ? 'bg-[#F3F3F3]' : 'bg-white hover:bg-gray-50'}">
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-14 shrink-0 flex justify-center">${ICONS[cat.iconKey] || ICONS.uberxDark}</div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-[15px] text-black truncate">${cat.name}</span>
              ${cat.seats ? `<span class="inline-flex items-center gap-0.5 text-xs font-bold text-black"><i data-lucide="user" class="w-3 h-3 fill-black"></i>${cat.seats}</span>` : ''}
            </div>
            <p class="text-xs text-gray-600 mt-0.5 truncate">${timeSubline}</p>
            ${cat.promoText ? `<p class="text-xs font-semibold text-blue-600 mt-0.5">${cat.promoText}</p>` : ''}
          </div>
        </div>
        <span class="font-bold text-sm text-black shrink-0 ml-2">${fare}</span>
      </button>
    `;
  }).join('');

  lucide.createIcons();
  document.getElementById('btn-confirm-ride').textContent = `Confirmar ${state.selectedCategory.name}`;

  document.querySelectorAll('.cat-item').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedCategory = CATEGORIES.find(c => c.id === btn.dataset.id);
      renderCategories();
    });
  });
}

document.getElementById('btn-open-where-to').addEventListener('click', () => openRideFlow());
document.querySelectorAll('.suggestion-card').forEach(card => {
  card.addEventListener('click', () => openRideFlow());
});

document.getElementById('btn-exit-ride-flow').addEventListener('click', () => {
  clearTimeout(state.searchTimer);
  rideMap.clearRoute();
  overlay.classList.add('hidden');
});

document.getElementById('btn-floating-back').addEventListener('click', () => {
  clearTimeout(state.searchTimer);
  renderWaypointInputs();
  renderPickerPlaces();
  validateWaypoints();
  showRideStep('route-picker');
});

document.getElementById('btn-confirm-ride').addEventListener('click', () => {
  showRideStep('searching');
  state.searchTimer = setTimeout(() => {
    state.driver = MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
    document.getElementById('driver-name').textContent = state.driver.name;
    document.getElementById('driver-initials').textContent = state.driver.initials;
    document.getElementById('driver-car').textContent = state.driver.car;
    document.getElementById('driver-plate').textContent = state.driver.plate;
    document.getElementById('driver-rating').innerHTML = `<i data-lucide="star" class="w-3 h-3 fill-black"></i> ${state.driver.rating}`;
    document.getElementById('trip-eta').textContent = `Chegada em ${state.routeData.durationMin} min`;
    lucide.createIcons();

    showRideStep('on-trip');

    rideMap.animateCar(
      state.routeData.coordinates,
      (pct) => {
        document.getElementById('trip-progress-bar').style.width = `${pct}%`;
        document.getElementById('trip-progress-label').textContent = `${pct}%`;
      },
      () => {
        const price = formatCurrency(calculateFare(state.selectedCategory, state.routeData.distanceKm));
        document.getElementById('final-price').textContent = price;
        showRideStep('rate-trip');
      }
    );
  }, 2000);
});

document.getElementById('btn-cancel-search').addEventListener('click', () => {
  clearTimeout(state.searchTimer);
  showRideStep('choose-car');
});

document.querySelectorAll('.star-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.rating = Number(btn.dataset.star);
    document.querySelectorAll('.star-btn').forEach(s => {
      const on = Number(s.dataset.star) <= state.rating;
      s.classList.toggle('text-amber-400', on);
      s.classList.toggle('text-gray-300', !on);
    });
  });
});

document.getElementById('btn-done-trip').addEventListener('click', () => {
  const price = formatCurrency(calculateFare(state.selectedCategory, state.routeData.distanceKm));
  const stopNames = state.stops.filter(Boolean).map(s => s.name);
  const fullDest = stopNames.length ? `${stopNames.join(' → ')} → ${state.destination.name}` : state.destination.name;

  Storage.addTrip({
    destination: fullDest,
    price,
    category: state.tripPurpose,
    rating: state.rating
  });
  rideMap.clearRoute();
  overlay.classList.add('hidden');
});

// Inicialização
renderHomeRecentPlaces();
renderAccount();

const routePlaceSearch = document.getElementById('route-place-search');
let placeSearchTimer = null;

routePlaceSearch.addEventListener('input', () => {
  const query = routePlaceSearch.value.trim();
  clearTimeout(placeSearchTimer);

  if (query.length < 3) {
    customSearchPlaces = [];
    renderPickerPlaces();
    return;
  }

  placeSearchTimer = setTimeout(async () => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&accept-language=pt-BR&q=${encodeURIComponent(query)}`;
      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' }
      });
      const results = await response.json();
      customSearchPlaces = results.map((item) => ({
        name: item.name || item.display_name.split(',')[0],
        address: item.display_name,
        coords: [Number(item.lat), Number(item.lon)]
      }));
      renderPickerPlaces();
    } catch (error) {
      customSearchPlaces = [];
      document.getElementById('picker-places-list').innerHTML =
        '<p class="text-xs text-gray-400 py-3 text-center">Não foi possível buscar este endereço.</p>';
    }
  }, 500);
});