const places = [
  { name: "Shopping Recife", address: "R. Padre Carapuceiro, 777", lat: -8.1196, lng: -34.9049 },
  { name: "Recife Antigo", address: "Praça do Marco Zero", lat: -8.0632, lng: -34.8711 },
  { name: "Aeroporto REC", address: "Av. Marechal Mascarenhas", lat: -8.1264, lng: -34.9236 },
  { name: "Praia de Boa Viagem", address: "Av. Boa Viagem", lat: -8.1183, lng: -34.8977 }
];

const rideTypes = [
  { id: "uberx", name: "UberX", icon: "car", time: "3 min", price: 18.9 },
  { id: "comfort", name: "Comfort", icon: "car-front", time: "5 min", price: 25.4 },
  { id: "moto", name: "Uber Moto", icon: "bike", time: "2 min", price: 12.7 }
];

let selectedPlace = null;
let selectedRide = rideTypes[0];
let map = null;
let routeLine = null;
let tripTimer = null;
let tripProgress = 0;

const $ = (id) => document.getElementById(id);

function showElement(element, visible) {
  element?.classList.toggle("hidden", !visible);
}

function renderIcons() {
  if (window.lucide) window.lucide.createIcons();

  const svg = {
    carIso: '<svg width="38" height="20" viewBox="0 0 38 20"><path d="M7 14l3-7h17l4 7" fill="#111"/><circle cx="10" cy="15" r="3" fill="#111"/><circle cx="28" cy="15" r="3" fill="#111"/><path d="M12 8h12l3 5H9z" fill="#fff" opacity=".7"/></svg>',
    deliveryBowl: '<svg width="36" height="22" viewBox="0 0 36 22"><path d="M4 11h28c0 7-6 9-14 9S4 18 4 11z" fill="#111"/><path d="M7 9c3-6 19-6 22 0" fill="#111"/></svg>',
    packageBox: '<svg width="42" height="42" viewBox="0 0 42 42"><rect x="8" y="10" width="26" height="24" rx="2" fill="#111"/><path d="M8 16l13 7 13-7M21 23v11" stroke="#fff" stroke-width="2"/></svg>',
    hourlyCar: '<svg width="42" height="42" viewBox="0 0 42 42"><rect x="7" y="18" width="28" height="11" rx="5" fill="#111"/><circle cx="13" cy="30" r="4" fill="#111"/><circle cx="29" cy="30" r="4" fill="#111"/></svg>',
    planeTail: '<svg width="120" height="100" viewBox="0 0 120 100"><path d="M20 90l70-78 10 12-55 66z" fill="#2B3478"/><circle cx="74" cy="34" r="10" fill="#818CF8"/></svg>',
    motoIso: '<svg width="42" height="42" viewBox="0 0 42 42"><circle cx="10" cy="31" r="6" fill="none" stroke="#111" stroke-width="4"/><circle cx="32" cy="31" r="6" fill="none" stroke="#111" stroke-width="4"/><path d="M10 31l9-13 8 13M19 18h9l4 13" fill="none" stroke="#111" stroke-width="4"/></svg>',
    avocado: '<svg width="44" height="44" viewBox="0 0 44 44"><path d="M22 4c9 8 15 20 10 29-4 8-17 8-22 1C4 26 12 13 22 4z" fill="#39A66D"/><circle cx="23" cy="29" r="7" fill="#8B5A35"/></svg>'
  };

  document.querySelectorAll("[data-svg]").forEach((holder) => {
    holder.innerHTML = svg[holder.dataset.svg] || "";
  });
}

function setupTabs() {
  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach((item) => {
        item.classList.remove("text-black");
        item.classList.add("text-gray-400");
      });
      button.classList.add("text-black");
      button.classList.remove("text-gray-400");

      ["home", "services", "activity", "account"].forEach((tab) => {
        showElement($(`tab-${tab}`), tab === button.dataset.tab);
      });
    });
  });

  const ridesTab = $("top-tab-rides");
  const deliveryTab = $("top-tab-delivery");
  ridesTab?.addEventListener("click", () => {
    showElement($("home-rides-content"), true);
    showElement($("home-delivery-content"), false);
    ridesTab.className = "pb-3 flex items-center gap-2 border-b-[3px] border-black font-bold text-base text-black transition";
    deliveryTab.className = "pb-3 flex items-center gap-2 border-b-[3px] border-transparent font-semibold text-base text-gray-500 hover:text-black transition";
  });
  deliveryTab?.addEventListener("click", () => {
    showElement($("home-rides-content"), false);
    showElement($("home-delivery-content"), true);
    deliveryTab.className = "pb-3 flex items-center gap-2 border-b-[3px] border-black font-bold text-base text-black transition";
    ridesTab.className = "pb-3 flex items-center gap-2 border-b-[3px] border-transparent font-semibold text-base text-gray-500 hover:text-black transition";
  });
}

function renderPlaceLists() {
  const recent = $("home-recent-places");
  const picker = $("picker-places-list");
  if (recent) {
    recent.innerHTML = places.slice(0, 3).map((place) => `
      <button class="recent-place w-full py-2.5 flex items-center gap-3 text-left" data-place="${place.name}">
        <span class="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"><i data-lucide="map-pin" class="w-4 h-4"></i></span>
        <span><strong class="block text-sm text-black">${place.name}</strong><small class="text-xs text-gray-500">${place.address}</small></span>
      </button>`).join("");
  }
  if (picker) {
    picker.innerHTML = places.map((place) => `
      <button class="destination-place w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 text-left" data-place="${place.name}">
        <span class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><i data-lucide="clock-3" class="w-4 h-4"></i></span>
        <span><strong class="block text-xs text-black">${place.name}</strong><small class="text-[11px] text-gray-500">${place.address}</small></span>
      </button>`).join("");
  }

  document.querySelectorAll(".recent-place, .destination-place").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.classList.contains("recent-place")) openRideFlow();
      selectPlace(places.find((place) => place.name === button.dataset.place));
    });
  });
  renderIcons();
}

function openRideFlow() {
  $("ride-flow-overlay").classList.remove("hidden");
  $("main-tabs-view").classList.add("overflow-hidden");
  showRideStep("route");
  selectedPlace = null;
  $("input-destination").value = "";
  $("input-origin").value = "Minha localização";

  setTimeout(() => {
    if (window.L && !$("map").classList.contains("leaflet-container")) {
      map = window.L.map("map", { zoomControl: false }).setView([-8.0632, -34.8711], 13);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
      }).addTo(map);
      window.L.marker([-8.0632, -34.8711]).addTo(map);
    } else if (map) {
      map.invalidateSize();
    }
  }, 50);
}

function closeRideFlow() {
  clearInterval(tripTimer);
  $("ride-flow-overlay").classList.add("hidden");
  $("main-tabs-view").classList.remove("overflow-hidden");
  showRideStep("route");
}

function selectPlace(place) {
  if (!place) return;
  selectedPlace = place;
  $("input-destination").value = `${place.name} - ${place.address}`;
  showRideStep("choose");

  if (map && window.L) {
    if (routeLine) map.removeLayer(routeLine);
    routeLine = window.L.polyline([[-8.0632, -34.8711], [place.lat, place.lng]], { color: "#111", weight: 5 }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });
  }
  renderRideTypes();
}

function renderRideTypes() {
  const list = $("categories-list");
  list.innerHTML = rideTypes.map((ride) => `
    <button class="ride-type w-full flex items-center justify-between p-3 border border-gray-200 rounded-xl ${selectedRide.id === ride.id ? "ring-2 ring-black" : ""}" data-ride="${ride.id}">
      <span class="flex items-center gap-3">
        <i data-lucide="${ride.icon}" class="w-8 h-8"></i>
        <span><strong class="block text-sm">${ride.name}</strong><small class="text-xs text-gray-500">${ride.time}</small></span>
      </span>
      <strong class="text-sm">R$ ${ride.price.toFixed(2).replace(".", ",")}</strong>
    </button>`).join("");
  document.querySelectorAll(".ride-type").forEach((button) => {
    button.addEventListener("click", () => {
      selectedRide = rideTypes.find((ride) => ride.id === button.dataset.ride);
      renderRideTypes();
      $("btn-confirm-ride").textContent = `Confirm ${selectedRide.name}`;
    });
  });
  $("btn-confirm-ride").textContent = `Confirm ${selectedRide.name}`;
  $("route-badge").textContent = `${selectedRide.time} - R$ ${selectedRide.price.toFixed(2).replace(".", ",")}`;
  renderIcons();
}

function showRideStep(step) {
  showElement($("step-route-picker"), step === "route");
  showElement($("step-choose-car"), step === "choose");
  showElement($("step-searching"), step === "searching");
  showElement($("step-on-trip"), step === "trip");
  showElement($("step-rate-trip"), step === "rate");
}

function startSearch() {
  showRideStep("searching");
  setTimeout(() => showRideStep("trip"), 1800);
  tripProgress = 0;
  $("trip-progress-bar").style.width = "0%";
  clearInterval(tripTimer);
  tripTimer = setInterval(() => {
    tripProgress = Math.min(100, tripProgress + 5);
    $("trip-progress-bar").style.width = `${tripProgress}%`;
    $("trip-progress-label").textContent = `${tripProgress}%`;
    $("trip-eta").textContent = tripProgress < 100 ? `Arriving in ${Math.max(1, 5 - Math.floor(tripProgress / 20))} min` : "Arrived";
    if (tripProgress >= 100) {
      clearInterval(tripTimer);
      setTimeout(() => showRideStep("rate"), 500);
      $("final-price").textContent = `R$ ${selectedRide.price.toFixed(2).replace(".", ",")}`;
    }
  }, 250);
}

function loadActivity() {
  const activity = JSON.parse(localStorage.getItem("uberActivity") || "[]");
  $("activity-list").innerHTML = activity.length ? activity.map((item) => `
    <div class="bg-gray-100 rounded-2xl p-4">
      <strong class="block text-sm">${item.place}</strong>
      <span class="text-xs text-gray-500">${item.ride} • R$ ${item.price}</span>
    </div>`).join("") : '<p class="text-sm text-gray-500">Nenhuma viagem registrada.</p>';
}

function saveTrip() {
  const activity = JSON.parse(localStorage.getItem("uberActivity") || "[]");
  activity.unshift({
    place: selectedPlace?.name || "Destino",
    ride: selectedRide.name,
    price: selectedRide.price.toFixed(2).replace(".", ",")
  });
  localStorage.setItem("uberActivity", JSON.stringify(activity.slice(0, 20)));
  loadActivity();
}

function setupAccount() {
  const savedName = localStorage.getItem("uberAccountName") || "Lucas Galdino";
  $("account-user-name").textContent = savedName;
  $("input-account-name").value = savedName;
  $("account-avatar").textContent = savedName.trim().charAt(0).toUpperCase() || "L";

  $("btn-save-account").addEventListener("click", () => {
    const name = $("input-account-name").value.trim();
    if (!name) return;
    localStorage.setItem("uberAccountName", name);
    $("account-user-name").textContent = name;
    $("account-avatar").textContent = name.charAt(0).toUpperCase();
  });
}

function setupEvents() {
  $("btn-open-where-to").addEventListener("click", openRideFlow);
  document.querySelectorAll("[data-service]").forEach((button) => button.addEventListener("click", openRideFlow));
  $("btn-exit-ride-flow").addEventListener("click", closeRideFlow);
  $("btn-confirm-ride").addEventListener("click", startSearch);
  $("btn-cancel-search").addEventListener("click", () => showRideStep("choose"));
  $("btn-done-trip").addEventListener("click", () => {
    saveTrip();
    closeRideFlow();
  });
  $("btn-clear-history").addEventListener("click", () => {
    localStorage.removeItem("uberActivity");
    loadActivity();
  });
  $("btn-schedule-now").addEventListener("click", () => {
    $("schedule-label").textContent = $("schedule-label").textContent === "Now" ? "Today" : "Now";
  });
  $("btn-see-all-services").addEventListener("click", () => {
    document.querySelector('[data-tab="services"]').click();
  });
  document.querySelectorAll(".star-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const rating = Number(button.dataset.star);
      document.querySelectorAll(".star-btn").forEach((star, index) => {
        star.classList.toggle("text-amber-400", index < rating);
        star.classList.toggle("text-gray-300", index >= rating);
      });
    });
  });
}

setupTabs();
setupEvents();
setupAccount();
renderPlaceLists();
loadActivity();
renderIcons();
