import { INITIAL_TRIPS } from './config.js';

const USER_KEY = 'uber_mobile_user';
const TRIPS_KEY = 'uber_mobile_trips_v2';

export const Storage = {
  getUser() {
    return JSON.parse(localStorage.getItem(USER_KEY)) || { name: 'Lucas Galdino' };
  },
  saveUser(name) {
    const clean = name.trim() || 'Passageiro';
    localStorage.setItem(USER_KEY, JSON.stringify({ name: clean }));
    return clean;
  },
  getTrips() {
    const raw = localStorage.getItem(TRIPS_KEY);
    if (!raw) {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(INITIAL_TRIPS));
      return [...INITIAL_TRIPS];
    }
    return JSON.parse(raw);
  },
  addTrip(trip) {
    const trips = this.getTrips();
    const now = new Date();
    const monthGroup = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const dateLabel = `${now.getDate()} ${now.toLocaleDateString('en-US', { month: 'short' })}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    trips.unshift({
      id: Date.now(),
      monthGroup,
      dateLabel,
      ...trip
    });
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  },
  clearTrips() {
    localStorage.setItem(TRIPS_KEY, JSON.stringify([]));
  }
};