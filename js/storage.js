import { INITIAL_TRIPS } from './config.js';

const USER_KEY = 'uber_mobile_user';
const TRIPS_KEY = 'uber_mobile_trips_v2';
const ENGLISH_MONTHS = {
  Jan: 'jan.',
  Feb: 'fev.',
  Mar: 'mar.',
  Apr: 'abr.',
  May: 'mai.',
  Jun: 'jun.',
  Jul: 'jul.',
  Aug: 'ago.',
  Sep: 'set.',
  Oct: 'out.',
  Nov: 'nov.',
  Dec: 'dez.'
};

function localizeTrip(trip) {
  const monthGroup = trip.monthGroup?.match(/^([A-Z][a-z]{2}) (\d{4})$/);
  const dateLabel = trip.dateLabel?.match(/^(\d{1,2}) ([A-Z][a-z]{2}), (\d{2}:\d{2})$/);
  const monthGroupMonth = monthGroup && ENGLISH_MONTHS[monthGroup[1]];
  const dateLabelMonth = dateLabel && ENGLISH_MONTHS[dateLabel[2]];

  return {
    ...trip,
    category: trip.category === 'Personal' ? 'Pessoal' : trip.category === 'Work' ? 'Trabalho' : trip.category,
    monthGroup: monthGroupMonth ? `${monthGroupMonth} de ${monthGroup[2]}` : trip.monthGroup,
    dateLabel: dateLabelMonth ? `${dateLabel[1]} de ${dateLabelMonth} às ${dateLabel[3]}` : trip.dateLabel
  };
}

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
    return JSON.parse(raw).map(localizeTrip);
  },
  addTrip(trip) {
    const trips = this.getTrips();
    const now = new Date();
    const monthGroup = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const dateLabel = `${now.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} às ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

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