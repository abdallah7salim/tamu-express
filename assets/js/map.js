import { DEFAULT_CENTER, state } from './state.js';
import { escapeHtml, money } from './utils.js';

export function initMap() {
  state.map = L.map('map').setView(DEFAULT_CENTER, 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(state.map);
}

export function renderMarkers(properties) {
  if (!state.map) return;

  state.markers.forEach((marker) => marker.remove());
  state.markers = [];

  properties.forEach((property) => {
    if (!property.latitude || !property.longitude) return;
    const marker = L.marker([property.latitude, property.longitude]).addTo(state.map);
    marker.bindPopup(`<strong>${escapeHtml(property.title)}</strong><br>${money(property.rent)}`);
    state.markers.push(marker);
  });

  if (state.markers.length) {
    const group = L.featureGroup(state.markers);
    state.map.fitBounds(group.getBounds().pad(0.2));
  }
}
