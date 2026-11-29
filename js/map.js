export class RideMap {
  constructor(elementId, center) {
    this.map = L.map(elementId, { zoomControl: false, maxZoom: 19 }).setView(center, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    this.routeLayer = null;
    this.pickupZoneLayer = null;
    this.markers = [];
    this.carMarker = null;
    this.timer = null;
  }

  refreshSize() {
    setTimeout(() => this.map.invalidateSize(), 100);
  }

  clearRoute() {
    if (this.timer) clearInterval(this.timer);
    if (this.routeLayer) {
      this.map.removeLayer(this.routeLayer);
      this.routeLayer = null;
    }
    if (this.pickupZoneLayer) {
      this.map.removeLayer(this.pickupZoneLayer);
      this.pickupZoneLayer = null;
    }
    if (this.carMarker) {
      this.map.removeLayer(this.carMarker);
      this.carMarker = null;
    }
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];
  }

  showPickupZone(centerCoords, zoneLabel) {
    this.clearRoute();
    this.map.setView(centerCoords, 16);

    this.pickupZoneLayer = L.circle(centerCoords, {
      radius: 180,
      color: '#2563EB',
      weight: 2.5,
      fillColor: '#3B82F6',
      fillOpacity: 0.18
    }).addTo(this.map);

    const pin = L.divIcon({
      html: `<div class="w-4 h-4 rounded-full bg-black border-[3px] border-white shadow"></div>`,
      className: '', iconSize: [16, 16], iconAnchor: [8, 8]
    });
    this.markers.push(L.marker(centerCoords, { icon: pin }).addTo(this.map));

    const badge = L.divIcon({
      html: `
        <div class="inline-flex items-center bg-[#1D4ED8] text-white shadow-md rounded-lg px-2.5 py-1.5 whitespace-nowrap -translate-y-8 text-[11px] font-semibold">
          ${zoneLabel}
        </div>
      `,
      className: '', iconSize: [0, 0], iconAnchor: [0, 0]
    });
    this.markers.push(L.marker(centerCoords, { icon: badge }).addTo(this.map));
  }

  async drawRoute(waypoints, durationLabelMin = 12, onBadgeClick = null) {
    this.clearRoute();

    if (!Array.isArray(waypoints) || waypoints.length < 2) {
      throw new Error('Selecione origem e destino');
    }

    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const stops = waypoints.slice(1, -1);

    const originPin = L.divIcon({
      html: `<div class="w-3.5 h-3.5 rounded-full bg-white border-[3.5px] border-black shadow"></div>`,
      className: '', iconSize: [14, 14], iconAnchor: [7, 7]
    });
    this.markers.push(L.marker(origin.coords, { icon: originPin }).addTo(this.map));

    stops.forEach((stop, idx) => {
      const stopPin = L.divIcon({
        html: `<div class="w-5 h-5 rounded bg-black text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow">${idx + 1}</div>`,
        className: '', iconSize: [20, 20], iconAnchor: [10, 10]
      });
      this.markers.push(L.marker(stop.coords, { icon: stopPin }).addTo(this.map));
    });

    const destPin = L.divIcon({
      html: `<div class="w-3.5 h-3.5 bg-black border-2 border-white shadow"></div>`,
      className: '', iconSize: [14, 14], iconAnchor: [7, 7]
    });
    this.markers.push(L.marker(destination.coords, { icon: destPin }).addTo(this.map));

    const originPill = L.divIcon({
      html: `
        <div class="inline-flex items-center bg-white shadow-md rounded overflow-hidden border border-gray-200 whitespace-nowrap -translate-y-8 cursor-pointer">
          <span class="bg-black text-white px-2 py-1 text-[10px] font-bold leading-tight text-center">
            ${durationLabelMin}<br><span class="text-[8px] font-normal">MIN</span>
          </span>
          <span class="px-2.5 py-1 text-xs font-semibold text-black flex items-center gap-1">
            ${origin.name} <span class="text-gray-400">›</span>
          </span>
        </div>
      `,
      className: '', iconSize: [0, 0], iconAnchor: [0, 0]
    });
    const originBadge = L.marker(origin.coords, { icon: originPill }).addTo(this.map);
    if (onBadgeClick) originBadge.on('click', onBadgeClick);
    this.markers.push(originBadge);

    const stopsSuffix = stops.length > 0 ? ` (${stops.length} ${stops.length === 1 ? 'parada' : 'paradas'})` : '';
    const destPill = L.divIcon({
      html: `
        <div class="inline-flex items-center bg-white shadow-md rounded px-2.5 py-1.5 border border-gray-200 whitespace-nowrap -translate-y-8 text-xs font-semibold text-black gap-1 cursor-pointer">
          ${destination.name}${stopsSuffix} <span class="text-gray-400">›</span>
        </div>
      `,
      className: '', iconSize: [0, 0], iconAnchor: [0, 0]
    });
    const destBadge = L.marker(destination.coords, { icon: destPill }).addTo(this.map);
    if (onBadgeClick) destBadge.on('click', onBadgeClick);
    this.markers.push(destBadge);

    const coordsParam = waypoints
      .map(wp => `${wp.coords[1]},${wp.coords[0]}`)
      .join(';');

    const url = `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data.routes || !data.routes.length) {
      throw new Error('Rota não encontrada para os pontos selecionados');
    }

    const route = data.routes[0];
    const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

    this.routeLayer = L.polyline(latLngs, {
      color: '#000000',
      weight: 4.5,
      lineJoin: 'round',
      lineCap: 'round'
    }).addTo(this.map);

    this.map.fitBounds(this.routeLayer.getBounds(), { padding: [55, 55] });

    return {
      distanceKm: route.distance / 1000,
      durationMin: Math.max(1, Math.ceil(route.duration / 60)),
      coordinates: latLngs
    };
  }

  animateCar(coordinates, onProgress, onFinish) {
    if (this.carMarker) this.map.removeLayer(this.carMarker);

    const carIcon = L.divIcon({
      html: `<div class="w-5 h-5 bg-black text-white rounded-full border-2 border-white shadow flex items-center justify-center text-[9px]">▲</div>`,
      className: '', iconSize: [20, 20], iconAnchor: [10, 10]
    });

    const total = coordinates.length;
    if (total === 0) {
      onFinish();
      return;
    }

    const step = Math.max(1, Math.ceil(total / 90));
    let i = 0;

    this.carMarker = L.marker(coordinates[0], { icon: carIcon }).addTo(this.map);

    this.timer = setInterval(() => {
      i += step;
      if (i >= total - 1) {
        this.carMarker.setLatLng(coordinates[total - 1]);
        onProgress(100);
        clearInterval(this.timer);
        onFinish();
        return;
      }
      this.carMarker.setLatLng(coordinates[i]);
      onProgress(Math.round((i / (total - 1)) * 100));
    }, 120);
  }
}